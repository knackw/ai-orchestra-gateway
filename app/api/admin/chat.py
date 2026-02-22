"""
Chat/Conversation API for Admin Playground.

Provides endpoints for:
- Creating and managing conversations
- Sending messages with conversation context
- Streaming responses
"""

import logging
import time
from typing import Optional
from datetime import datetime, timezone
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from app.api.v1.generate import get_provider_instance, AVAILABLE_PROVIDERS, EU_PROVIDERS
from app.services.ai_gateway import ProviderAPIError
from app.services.privacy import DataPrivacyShield

logger = logging.getLogger(__name__)

router = APIRouter()


# In-memory storage for conversations (replace with database in production)
_conversations_db: dict = {}
_messages_db: dict = {}


# --- Pydantic Models ---

class Message(BaseModel):
    """Chat message model."""
    id: str
    conversation_id: str
    role: str  # 'user', 'assistant', 'system'
    content: str
    tokens: Optional[int] = None
    created_at: str


class Conversation(BaseModel):
    """Conversation model."""
    id: str
    title: str
    provider: str
    model: str
    system_prompt: Optional[str] = None
    temperature: float = 0.7
    max_tokens: int = 1000
    messages: list[Message] = []
    created_at: str
    updated_at: str


class CreateConversationRequest(BaseModel):
    """Request to create a new conversation."""
    title: str = Field(default="Neue Unterhaltung", max_length=200)
    provider: str = Field(..., description="Provider to use")
    model: str = Field(..., description="Model to use")
    system_prompt: Optional[str] = Field(None, max_length=10000)
    temperature: float = Field(default=0.7, ge=0, le=2)
    max_tokens: int = Field(default=1000, ge=1, le=8192)


class SendMessageRequest(BaseModel):
    """Request to send a message."""
    content: str = Field(..., min_length=1, max_length=50000)
    stream: bool = Field(default=False, description="Whether to stream the response")


class SendMessageResponse(BaseModel):
    """Response after sending a message."""
    user_message: Message
    assistant_message: Message
    tokens_used: int
    duration_ms: int


class ConversationListItem(BaseModel):
    """Conversation list item (without messages)."""
    id: str
    title: str
    provider: str
    model: str
    message_count: int
    created_at: str
    updated_at: str


# --- Conversation Endpoints ---

@router.get("/chat/conversations", response_model=list[ConversationListItem])
async def list_conversations():
    """List all conversations."""
    conversations = []
    for conv_id, conv in _conversations_db.items():
        message_count = len([m for m in _messages_db.values() if m["conversation_id"] == conv_id])
        conversations.append(ConversationListItem(
            id=conv["id"],
            title=conv["title"],
            provider=conv["provider"],
            model=conv["model"],
            message_count=message_count,
            created_at=conv["created_at"],
            updated_at=conv["updated_at"],
        ))
    return sorted(conversations, key=lambda x: x.updated_at, reverse=True)


@router.post("/chat/conversations", response_model=Conversation)
async def create_conversation(request: CreateConversationRequest):
    """Create a new conversation."""
    if request.provider not in AVAILABLE_PROVIDERS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid provider. Available: {list(AVAILABLE_PROVIDERS.keys())}"
        )

    conv_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()

    conversation = {
        "id": conv_id,
        "title": request.title,
        "provider": request.provider,
        "model": request.model,
        "system_prompt": request.system_prompt,
        "temperature": request.temperature,
        "max_tokens": request.max_tokens,
        "created_at": now,
        "updated_at": now,
    }

    _conversations_db[conv_id] = conversation
    logger.info(f"Created conversation: {conv_id}")

    return Conversation(**conversation, messages=[])


@router.get("/chat/conversations/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: str):
    """Get a conversation with all messages."""
    if conversation_id not in _conversations_db:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conv = _conversations_db[conversation_id]
    messages = sorted(
        [Message(**m) for m in _messages_db.values() if m["conversation_id"] == conversation_id],
        key=lambda x: x.created_at
    )

    return Conversation(**conv, messages=messages)


@router.patch("/chat/conversations/{conversation_id}", response_model=Conversation)
async def update_conversation(conversation_id: str, title: Optional[str] = None):
    """Update conversation title."""
    if conversation_id not in _conversations_db:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conv = _conversations_db[conversation_id]
    if title:
        conv["title"] = title
    conv["updated_at"] = datetime.now(timezone.utc).isoformat()
    _conversations_db[conversation_id] = conv

    messages = sorted(
        [Message(**m) for m in _messages_db.values() if m["conversation_id"] == conversation_id],
        key=lambda x: x.created_at
    )

    return Conversation(**conv, messages=messages)


@router.delete("/chat/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation and all its messages."""
    if conversation_id not in _conversations_db:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Delete messages
    messages_to_delete = [
        m_id for m_id, m in _messages_db.items()
        if m["conversation_id"] == conversation_id
    ]
    for m_id in messages_to_delete:
        del _messages_db[m_id]

    del _conversations_db[conversation_id]
    logger.info(f"Deleted conversation: {conversation_id}")

    return {"message": "Conversation deleted successfully"}


# --- Message Endpoints ---

@router.post("/chat/conversations/{conversation_id}/messages", response_model=SendMessageResponse)
async def send_message(conversation_id: str, request: SendMessageRequest):
    """
    Send a message to a conversation and get AI response.

    This maintains conversation context by including previous messages.
    """
    if conversation_id not in _conversations_db:
        raise HTTPException(status_code=404, detail="Conversation not found")

    conv = _conversations_db[conversation_id]
    start_time = time.time()

    # Sanitize user message
    sanitized_content, pii_found = DataPrivacyShield.sanitize(request.content)
    if pii_found:
        logger.warning(f"PII detected in chat message for conversation {conversation_id}")

    # Create user message
    user_msg_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()
    user_message = {
        "id": user_msg_id,
        "conversation_id": conversation_id,
        "role": "user",
        "content": sanitized_content,
        "tokens": len(sanitized_content) // 4,  # Rough estimate
        "created_at": now,
    }
    _messages_db[user_msg_id] = user_message

    # Build conversation context
    messages = sorted(
        [m for m in _messages_db.values() if m["conversation_id"] == conversation_id],
        key=lambda x: x["created_at"]
    )

    # Build prompt with context
    context_parts = []
    if conv.get("system_prompt"):
        sanitized_system, _ = DataPrivacyShield.sanitize(conv["system_prompt"])
        context_parts.append(f"System: {sanitized_system}")

    for msg in messages[-10:]:  # Last 10 messages for context
        role_prefix = "User" if msg["role"] == "user" else "Assistant"
        context_parts.append(f"{role_prefix}: {msg['content']}")

    full_prompt = "\n\n".join(context_parts)

    # Get AI response
    try:
        provider = get_provider_instance(conv["provider"], conv["model"])

        try:
            content, output_tokens = await provider.generate(
                full_prompt,
                max_tokens=conv["max_tokens"],
                temperature=conv["temperature"]
            )
        except TypeError:
            content, output_tokens = await provider.generate(full_prompt)

    except ProviderAPIError as e:
        logger.error(f"AI generation error in chat: {e}")
        raise HTTPException(status_code=500, detail="AI generation failed") from e
    except Exception as e:
        logger.error(f"Unexpected error in chat: {e}")
        raise HTTPException(status_code=500, detail="Internal error") from e

    # Create assistant message
    assistant_msg_id = str(uuid4())
    now = datetime.now(timezone.utc).isoformat()
    assistant_message = {
        "id": assistant_msg_id,
        "conversation_id": conversation_id,
        "role": "assistant",
        "content": content,
        "tokens": output_tokens,
        "created_at": now,
    }
    _messages_db[assistant_msg_id] = assistant_message

    # Update conversation timestamp
    conv["updated_at"] = now
    _conversations_db[conversation_id] = conv

    duration_ms = int((time.time() - start_time) * 1000)

    logger.info(
        f"Chat message in {conversation_id}: "
        f"input_tokens={user_message['tokens']}, output_tokens={output_tokens}, "
        f"duration_ms={duration_ms}"
    )

    return SendMessageResponse(
        user_message=Message(**user_message),
        assistant_message=Message(**assistant_message),
        tokens_used=user_message["tokens"] + output_tokens,
        duration_ms=duration_ms,
    )


@router.delete("/chat/conversations/{conversation_id}/messages/{message_id}")
async def delete_message(conversation_id: str, message_id: str):
    """Delete a specific message from a conversation."""
    if conversation_id not in _conversations_db:
        raise HTTPException(status_code=404, detail="Conversation not found")

    if message_id not in _messages_db:
        raise HTTPException(status_code=404, detail="Message not found")

    if _messages_db[message_id]["conversation_id"] != conversation_id:
        raise HTTPException(status_code=400, detail="Message does not belong to this conversation")

    del _messages_db[message_id]
    logger.info(f"Deleted message {message_id} from conversation {conversation_id}")

    return {"message": "Message deleted successfully"}


@router.post("/chat/conversations/{conversation_id}/clear")
async def clear_conversation(conversation_id: str):
    """Clear all messages from a conversation."""
    if conversation_id not in _conversations_db:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Delete all messages
    messages_to_delete = [
        m_id for m_id, m in _messages_db.items()
        if m["conversation_id"] == conversation_id
    ]
    for m_id in messages_to_delete:
        del _messages_db[m_id]

    logger.info(f"Cleared all messages from conversation {conversation_id}")

    return {"message": "Conversation cleared successfully"}
