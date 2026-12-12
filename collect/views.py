from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import AnonymousUser
from django.contrib import messages
from django.shortcuts import render, redirect, get_object_or_404
from .forms import LoopForm, PersonForm
from .models import Course, Party, Loop, Person


def home(request):
    loops = (
        []
        if request.user == AnonymousUser()
        else Loop.objects.filter(author=request.user)[:4]
    )
    return render(request, "collect/home.html", {"loops": loops})


@login_required
def detail(request):
    loops = Loop.objects.filter(author=request.user)
    return render(request, "collect/list_loop.html", {"loops": loops})


@login_required
def add_loop(request):
    courses = Course.objects.all()
    if request.method == "POST":
        form = LoopForm(data=request.POST, user=request.user)
        form.instance.author = request.user
        if form.is_valid():
            form.save()
            messages.success(request, "Loop data added successfully!")
            return redirect("home")

    else:
        form = LoopForm(user=request.user)
    return render(request, "collect/add_loop.html", {"form": form, "courses": courses})


@login_required
def edit_loop(request, pk):
    courses = Course.objects.all()
    loop = get_object_or_404(Loop, pk=pk)
    if request.method == "POST":
        form = LoopForm(data=request.POST, user=request.user)
        form.instance.author = request.user
        if form.is_valid():
            form.save()
            messages.success(request, "Loop data updated!")
            return redirect("home")

    else:
        form = LoopForm(instance=loop, user=request.user)
    return render(request, "collect/edit_loop.html", {"form": form, "courses": courses})


@login_required
def add_person(request):
    if request.method == "POST":
        form = PersonForm(data=request.POST, user=request.user)
        instance = form.save(commit=False)
        if not hasattr(instance, "group"):
            full = f"{instance.last_name}-{instance.first_name}".upper()
            group = Party.objects.create(name=full, author=request.user)
            instance.group = group
        if form.is_valid():
            form.save()
            messages.success(request, "Player added successfully!")
            return redirect("home")

    else:
        form = PersonForm(user=request.user)
    return render(request, "collect/add_person.html", {"form": form})


@login_required
def edit_person(request, pk):
    person = get_object_or_404(Person, pk=pk)
    if request.method == "POST":
        form = PersonForm(data=request.POST, user=request.user)
        if form.is_valid():
            form.save()
            messages.success(request, "Player updated!")
            return redirect("home")

    else:
        form = PersonForm(instance=person, user=request.user)
    return render(request, "collect/add_person.html", {"form": form})
