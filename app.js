const API_URL = "http://127.0.0.1:8000";

const textButton =
document.getElementById("analyzeTextBtn");

const pdfButton =
document.getElementById("analyzePdfBtn");

const result =
document.getElementById("result");

const loading =
document.getElementById("loading");

/* ------------------------
   Analyze Text
------------------------ */

textButton.addEventListener(
    "click",
    async () => {

        const text =
        document.getElementById(
            "textInput"
        ).value;

        const action =
        document.getElementById(
            "action"
        ).value;

        if (!text.trim()) {

            alert(
                "Please enter document text."
            );

            return;
        }

        loading.style.display = "block";

        result.innerHTML = "";

        const formData =
        new FormData();

        formData.append(
            "text",
            text
        );

        formData.append(
            "action",
            action
        );

        try {

            const response =
            await fetch(
                `${API_URL}/analyze-text`,
                {
                    method: "POST",
                    body: formData
                }
            );

            const reader =
            response.body.getReader();

            const decoder =
            new TextDecoder();

            while (true) {

                const {
                    done,
                    value
                } =
                await reader.read();

                if (done) break;

                result.innerHTML +=
                decoder.decode(value);
            }

        } catch (error) {

            console.error(error);

            result.innerHTML =
            "Error connecting to server.";

        } finally {

            loading.style.display =
            "none";
        }
    }
);


/* ------------------------
   Analyze PDF
------------------------ */

pdfButton.addEventListener(
    "click",
    async () => {

        const file =
        document.getElementById(
            "pdfFile"
        ).files[0];

        const action =
        document.getElementById(
            "action"
        ).value;

        if (!file) {

            alert(
                "Please upload a PDF file."
            );

            return;
        }

        loading.style.display =
        "block";

        result.innerHTML = "";

        const formData =
        new FormData();

        formData.append(
            "file",
            file
        );

        formData.append(
            "action",
            action
        );

        try {

           const response =
await fetch(
    `${API_URL}/analyze-text`,
    {
        method: "POST",
        body: formData
    }
);

console.log("Status:", response.status);

if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText);
}

            const reader =
            response.body.getReader();

            const decoder =
            new TextDecoder();

            while (true) {

                const {
                    done,
                    value
                } =
                await reader.read();

                if (done) break;

                result.innerHTML +=
                decoder.decode(value);
            }

        } catch (error) {

    console.error(error);

    result.innerHTML =
    "ERROR: " + error.message;

} finally {

            loading.style.display =
            "none";
        }
    }
);