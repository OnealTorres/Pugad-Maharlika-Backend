const query_template = () => {
  return `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Query Page</title>
          <script>
            // Function to send the query string to the backend
            async function runQuery() {
              const queryString = document.getElementById("query_string").value; // Get the query string from the textarea
  
              try {
                // Make a POST request to the backend
                const response = await fetch("/execute-query", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({ query: queryString }),
                });
  
                // Parse the JSON response
                const data = await response.json();
                console.log(data.result)
                // Display the response in the result div
                document.getElementById("message").innerText= data.msg
                document.getElementById("result").innerText = JSON.stringify(data.result, null, 2);;
              } catch (error) {
                console.error("Error executing query:", error);
                document.getElementById("result").innerText = "Error executing query";
              }
            }
          </script>
        </head>
        <body>
          <div id="result" style="margin-top: 2rem; margin-bottom: 2rem"></div>
          <div id="message" style="margin-top: 1rem; margin-bottom: 1rem"></div>
          <div style="display: flex; flex-direction: column; width: 100%; height: auto">
            <div>
              <textarea id="query_string" style="width: 96%; padding:1rem"></textarea>
            </div>
            <div>
              <!-- Attach the runQuery function to the button's onclick event -->
              <button onclick="runQuery()" style="width: 100%; height:40px; text-align: center">RUN QUERY</button>
            </div>
          </div>
        </body>
      </html>
    `;
};

module.exports = query_template;
