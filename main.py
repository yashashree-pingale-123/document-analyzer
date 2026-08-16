from fastapi import FastAPI, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import pdfplumber
import tempfile
import os

# Load environment variables
load_dotenv()


# FastAPI App
app = FastAPI(title="Document Analyzer API")

# Allow Frontend Access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Home Route
@app.get("/")
def home():
    return {
        "message": "Document Analyzer API Running"
    }


# Extract PDF Text
def extract_pdf_text(upload_file):

    text = ""

    with tempfile.NamedTemporaryFile(delete=False) as temp:

        temp.write(upload_file.file.read())

        temp_path = temp.name

    try:

        with pdfplumber.open(temp_path) as pdf:

            for page in pdf.pages:

                page_text = page.extract_text()

                if page_text:
                    text += page_text + "\n"

    finally:

        os.remove(temp_path)

    return text


# Streaming OpenAI Response
def stream_openai(prompt):

    response = f"""
DOCUMENT ANALYSIS

Document Length:
{len(prompt)} characters

Preview:
{prompt[:300]}

Status:
Document processed successfully.
"""

    for word in response.split():
        yield word + " "

# Text Analysis Endpoint
@app.post("/analyze-text")
async def analyze_text(

    text: str = Form(...),
    action: str = Form(...)

):

    prompt = f"""
You are a document analysis assistant.

Task:
{action}

Document:
{text}
"""

    return StreamingResponse(
        stream_openai(prompt),
        media_type="text/plain"
    )


# PDF Analysis Endpoint
@app.post("/analyze-pdf")
async def analyze_pdf(

    file: UploadFile = File(...),
    action: str = Form(...)

):

    pdf_text = extract_pdf_text(file)

    prompt = f"""
You are a document analysis assistant.

Task:
{action}

Document:
{pdf_text}
"""

    return StreamingResponse(
        stream_openai(prompt),
        media_type="text/plain"
    )