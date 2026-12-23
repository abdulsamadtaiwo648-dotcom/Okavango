# A tiny service that checks input and writes its own API contract. Fake data only.
from typing import Annotated, Literal
from fastapi import FastAPI
from pydantic import BaseModel, Field
class VerificationRequest(BaseModel):
    country: Literal["ZA"]
    id_type: Literal["NATIONAL_ID"]
    id_number: Annotated[str, Field(pattern=r"^[0-9]{13}$")]
    reference: Annotated[str, Field(min_length=1, max_length=100)]
class Accepted(BaseModel):
    status: Literal["pending"]
app = FastAPI()
@app.post("/verify", status_code=202)
async def verify(ask: VerificationRequest) -> Accepted:
    return Accepted(status="pending")
@app.webhooks.post("result")
def result(body: Accepted) -> None: ...
