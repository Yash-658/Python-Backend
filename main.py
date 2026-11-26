from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import problems, users, submissions

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(problems.router)      # without this, FastAPI doesn't know that the routes inside problems.py should be part of the application.
app.include_router(users.router)
app.include_router(submissions.router)

@app.get("/")
async def root():
    return {'message':'hello d0LL'}