import json
import os
from openai import OpenAI

client = OpenAI(api_key=os.environ['OPENAI_API_KEY'])

def classify_feedback(text):
    prompt = f"""
    Categorize the following student feedback into one of:
    - Concern
    - Appreciation
    - Suggestion

    Return only valid JSON like:
    {{ "category": "Concern" }}

    Feedback: "{text}"
    """

    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0
    )

    return json.loads(response.choices[0].message.content)

def lambda_handler(event, context):
    body = json.loads(event['body'])
    feedbacks = body.get("feedbacks", [])

    results = []

    for fb in feedbacks:
        classification = classify_feedback(fb)
        results.append({
            "feedback": fb,
            "category": classification["category"]
        })

    return {
        "statusCode": 200,
        "headers": {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "*"
        },
        "body": json.dumps(results)
    }
