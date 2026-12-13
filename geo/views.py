from django.shortcuts import render

from collect.models import Course


def home(request):
    courses = Course.objects.all()
    return render(request, "geo/home.html", {"courses": courses})
