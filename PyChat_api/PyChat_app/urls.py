from django.urls import path
from . import views


urlpatterns = [
    # Auth
    path("auth/login/", views.login_view, name="login"),
    path("auth/register/", views.register_view, name="register"),
    path("auth/logout/", views.logout_view, name="logout"),
    path("auth/user/", views.current_user_view, name="current_user"),

    # Chat
    path("prompt_gpt/", views.prompt_gpt, name="prompt_gpt"),
    path("get_chat_messages/<str:pk>/", views.get_chat_messages, name="get_chat_messages"),
    path("todays_chat/", views.todays_chat, name="todays_chat"),
    path("yesterdays_chat/", views.yesterdays_chat, name="yesterdays_chat"),
    path("seven_days_chat/", views.seven_days_chat, name="seven_days_chat"),
    path("clear_chats/", views.clear_all_chats, name="clear_all_chats"),
    path("delete_chat/<str:pk>/", views.delete_chat, name="delete_chat"),
]