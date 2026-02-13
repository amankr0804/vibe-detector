const API_URL = "http://localhost:3001";

let chart;

async function analyzeFeedback() {

    const input = document.getElementById("feedbackInput").value;
    const feedbacks = input.split("\n").filter(f => f.trim() !== "");

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ feedbacks })
    });

    const data = await response.json();

    displayResults(data);
    updateChart(data);
}

function displayResults(data) {
    const resultsDiv = document.getElementById("results");
    resultsDiv.innerHTML = "";

    data.forEach(item => {
        if (item.category === null) {
            alert(`⚠️ No keywords found for: "${item.feedback}"\n\nPlease use keywords like:\n- Concern: confusing, bad, sad\n- Appreciation: great, good, delighted\n- Suggestion: could, can, would, will`);
        } else {
            resultsDiv.innerHTML += `
                <p><strong>${item.feedback}</strong> → ${item.category}</p>
            `;
        }
    });
}

function updateChart(data) {

    const counts = {
        Appreciation: 0,
        Concern: 0,
        Suggestion: 0
    };

    data.forEach(item => {
        if (item.category !== null) {
            counts[item.category]++;
        }
    });

    const ctx = document.getElementById("chart");

    if (chart) chart.destroy();

    chart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(counts),
            datasets: [{
                data: Object.values(counts),
                backgroundColor: ['#4CAF50', '#f44336', '#2196F3']
            }]
        }
    });
}
