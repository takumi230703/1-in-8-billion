from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from person import Person
from life_event import LifeEvent
from country import Country
from countries_data import COUNTRIES
from user import LoginRequest, SignupRequest, TokenResponse, User
from auth import create_access_token, hash_password, users_db, verify_password

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/signup")
def signup(request: SignupRequest) -> TokenResponse:
    if request.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")

    users_db[request.email] = User(
        email=request.email,
        hashed_password=hash_password(request.password),
    )
    return TokenResponse(access_token=create_access_token(request.email))


@app.post("/login")
def login(request: LoginRequest) -> TokenResponse:
    user = users_db.get(request.email)
    if user is None or not verify_password(request.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    return TokenResponse(access_token=create_access_token(user.email))


@app.get("/countries")
def get_countries() -> list[Country]:
    return COUNTRIES


@app.get("/person")
def get_person() -> Person:
    return Person(
        name="Amara Diallo",
        age=27,
        country="Senegal",
        income=140,
        education="Bachelor's degree",
        occupation="Primary school teacher",
        bio="Amara wakes before sunrise to prepare breakfast for her family, then walks twenty minutes to the school where she teaches forty students in a single classroom.",
        health=80,
        happiness=70,
        knowledge=60,
        relationship=75,
        life_log=[
            LifeEvent(age=0, event="Born in Dakar, Senegal."),
            LifeEvent(age=6, event="Started primary school."),
            LifeEvent(age=18, event="Graduated secondary school and moved to Thiès for university."),
            LifeEvent(age=22, event="Earned a bachelor's degree in education."),
            LifeEvent(age=24, event="Married Ousmane, a shopkeeper from her hometown."),
            LifeEvent(age=25, event="Began teaching at a primary school in Dakar."),
            LifeEvent(age=26, event="Gave birth to her first child, a daughter."),
        ],
    )
