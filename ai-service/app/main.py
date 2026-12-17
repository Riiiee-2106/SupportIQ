from fastapi import FastAPI

app = FastAPI(title="SupportIQ AI")


@app.get("/health")
def health():
    return {"status": "ok"}
