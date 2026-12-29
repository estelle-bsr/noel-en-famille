"""HTTP views of the local server."""

import json
from _thread import interrupt_main
from threading import Timer

from django.http import HttpRequest, HttpResponse, JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods, require_POST

from advent.content.catalog import build_catalog
from advent.models import FamilyState
from advent.pages import LOCAL_EDITION, Page, render_page

STATE_VERSION = 1
QUIT_DELAY = 0.5


@require_GET
@ensure_csrf_cookie
def show_page(request: HttpRequest, page: Page) -> HttpResponse:
    """Display one page of the site."""
    return HttpResponse(render_page(page, LOCAL_EDITION))


@require_GET
def show_exercises(request: HttpRequest) -> JsonResponse:
    """Return every exercise, by subject and level."""
    return JsonResponse(build_catalog())


@require_http_methods(["GET", "PUT", "DELETE"])
def family_state(request: HttpRequest) -> HttpResponse:
    """Read, replace or erase what the family entered."""
    if request.method == "GET":
        return JsonResponse({"state": FamilyState.load()})
    if request.method == "DELETE":
        FamilyState.erase()
        return HttpResponse(status=204)
    try:
        document = json.loads(request.body)
    except ValueError:
        return JsonResponse({"error": "invalid JSON"}, status=400)
    if not isinstance(document, dict) or document.get("version") != STATE_VERSION:
        return JsonResponse({"error": "unknown document"}, status=400)
    FamilyState.replace(document)
    return HttpResponse(status=204)


@require_POST
def quit_application(request: HttpRequest) -> HttpResponse:
    """Stop the local server, once this answer has been sent."""
    Timer(QUIT_DELAY, interrupt_main).start()
    return HttpResponse(status=204)
