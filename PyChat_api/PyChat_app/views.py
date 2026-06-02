from google import genai
from django.conf import settings
from django.shortcuts import render, get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.response import Response
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie
from PyChat_app.models import Chat, ChatMessage, CustomUser
from PyChat_app.serializers import ChatMessageSerializer, ChatSerializer
from django.utils import timezone
from datetime import timedelta


# Create your views here.
gemini_client = None


def get_gemini_client():
    global gemini_client
    if not settings.GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY is missing. Add it to your backend .env file.")
    if gemini_client is None:
        gemini_client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return gemini_client


def createChatTitle(user_message):
    try:
        response = get_gemini_client().models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=f"Give a short, descriptive title for this conversation in not more than 5 words.\n\n{user_message}",
        )
        title = response.text.strip().strip('"').strip("'")
    except Exception:
        title = user_message[:50]
    return title


# ─── Auth Views ───────────────────────────────────────────────────────────────

@csrf_exempt
@api_view(['POST'])
@authentication_classes([])
@permission_classes([])
def login_view(request):
    username = request.data.get("username")
    password = request.data.get("password")

    if not username or not password:
        return Response({"error": "Username and password are required."}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, username=username, password=password)
    if user is not None:
        login(request, user)
        return Response({"user": {"id": user.id, "username": user.username, "email": user.email}})
    else:
        return Response({"error": "Invalid credentials."}, status=status.HTTP_401_UNAUTHORIZED)


@csrf_exempt
@api_view(['POST'])
@authentication_classes([])
@permission_classes([])
def register_view(request):
    username = request.data.get("username")
    email = request.data.get("email")
    password = request.data.get("password")

    if not username or not email or not password:
        return Response({"error": "Username, email, and password are required."}, status=status.HTTP_400_BAD_REQUEST)

    if CustomUser.objects.filter(username=username).exists():
        return Response({"error": "Username already taken."}, status=status.HTTP_400_BAD_REQUEST)

    if CustomUser.objects.filter(email=email).exists():
        return Response({"error": "Email already registered."}, status=status.HTTP_400_BAD_REQUEST)

    user = CustomUser.objects.create_user(username=username, email=email, password=password)
    login(request, user)
    return Response({"user": {"id": user.id, "username": user.username, "email": user.email}}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
def logout_view(request):
    logout(request)
    return Response({"message": "Logged out successfully."})


@ensure_csrf_cookie
@api_view(['GET'])
@authentication_classes([])
@permission_classes([])
def current_user_view(request):
    if request.user.is_authenticated:
        return Response({"user": {"id": request.user.id, "username": request.user.username, "email": request.user.email}})
    return Response({"user": None})


# ─── Chat Views ───────────────────────────────────────────────────────────────

@api_view(['POST'])
def prompt_gpt(request):
    chat_id = request.data.get("chat_id")
    content = request.data.get("content")

    if not chat_id:
        return Response({"error": "Chat ID was not provided."}, status=400)

    if not content:
        return Response({"error": "There was no prompt passed."}, status=400)

    chat, created = Chat.objects.get_or_create(id=chat_id)

    # Only generate a title on the first user message
    if created or not chat.messages.filter(role="user").exists():
        chat.title = createChatTitle(content)
        chat.save()

    ChatMessage.objects.create(role="user", chat=chat, content=content)

    chat_messages = chat.messages.order_by("created_at")[:10]

    conversation = (
        "You are a helpful, creative, and versatile assistant. "
        "Be varied and original in your responses — especially for requests like jokes, "
        "examples, or suggestions. Never repeat answers you may have given in previous sessions.\n\n"
    )
    conversation += "\n".join(
        f"{message.role}: {message.content}" for message in chat_messages
    )

    try:
        response = get_gemini_client().models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=conversation,
        )
        gemini_reply = response.text
    except Exception as e:
        status_code = getattr(e, "status_code", None)
        error_text = str(e)
        if status_code == 429 or "RESOURCE_EXHAUSTED" in error_text or "quota" in error_text.lower():
            return Response(
                {"error": "Gemini quota exceeded. Check your Gemini API quota, then try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        if isinstance(e, RuntimeError):
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response({"error": f"Gemini API error: {str(e)}"}, status=status.HTTP_502_BAD_GATEWAY)

    ChatMessage.objects.create(role="assistant", content=gemini_reply, chat=chat)
    return Response({"reply": gemini_reply}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def get_chat_messages(request, pk):
    chat = Chat.objects.filter(id=pk).first()
    if chat is None:
        return Response([])
    chatmessages = chat.messages.all()
    serializer = ChatMessageSerializer(chatmessages, many=True)
    return Response(serializer.data)


@api_view(["GET"])
def todays_chat(request):
    today = timezone.now().date()
    chats = Chat.objects.filter(created_at__date=today).order_by("-created_at")[:10]
    serializer = ChatSerializer(chats, many=True)
    return Response(serializer.data)


@api_view(["GET"])
def yesterdays_chat(request):
    yesterday = timezone.now().date() - timedelta(days=1)
    chats = Chat.objects.filter(created_at__date=yesterday).order_by("-created_at")[:10]
    serializer = ChatSerializer(chats, many=True)
    return Response(serializer.data)


@api_view(["GET"])
def seven_days_chat(request):
    today = timezone.now().date()
    yesterday = today - timedelta(days=1)
    seven_days_ago = today - timedelta(days=7)
    chats = Chat.objects.filter(created_at__lt=yesterday, created_at__gte=seven_days_ago).order_by("-created_at")[:10]
    serializer = ChatSerializer(chats, many=True)
    return Response(serializer.data)


@api_view(["DELETE"])
def clear_all_chats(request):
    count, _ = Chat.objects.all().delete()
    return Response({"message": f"Deleted {count} chat(s)."})


@api_view(["DELETE"])
def delete_chat(request, pk):
    chat = get_object_or_404(Chat, id=pk)
    chat.delete()
    return Response({"message": "Chat deleted."})
