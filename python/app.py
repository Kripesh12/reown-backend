from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import os

# ------------------------------
# Request Schema
# ------------------------------
class CommentRequest(BaseModel):
    text: str

# ------------------------------
# Initialize FastAPI
# ------------------------------
app = FastAPI(title="Toxic Comment Detector")

# ------------------------------
# Load Models
# ------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "models")

MODEL_PATH = os.path.join(MODEL_DIR, "detector.pkl")
VECTORIZER_PATH = os.path.join(MODEL_DIR, "vectorizer.pkl")

model = joblib.load(MODEL_PATH)
vectorizer = joblib.load(VECTORIZER_PATH)

# ------------------------------
# Import Python Preprocessing
# ------------------------------
from python.utils.preprocess import clean_text


# ------------------------------
# Prediction Endpoint
# ------------------------------
@app.post("/predict")
def predict_comment(request: CommentRequest):
    # Clean
    cleaned_text = clean_text(request.text)

    # Vectorize
    X = vectorizer.transform([cleaned_text])

    # Predict
    prediction = model.predict(X)[0]

    # Optional probability output
    if hasattr(model, "predict_proba"):
        proba = model.predict_proba(X)[0]
        proba = [float(round(p, 4)) for p in proba]
    else:
        proba = None

    # Return structured result
    return {
        "input": request.text,
        "cleaned": cleaned_text,
        "prediction": int(prediction),
        "probability": proba
    }
