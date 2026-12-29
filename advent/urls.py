"""URLs of the application."""

from django.urls import path

from advent import views
from advent.pages import PAGES

urlpatterns = [
    path("", views.show_page, {"page": PAGES[0]}),
    *(path(page.file_name, views.show_page, {"page": page}) for page in PAGES),
    path("data/exercises.json", views.show_exercises),
    path("api/state", views.family_state),
    path("api/quit", views.quit_application),
]
