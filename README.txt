NEW YEAR MULTIPLAYER DRAWING WEBSITE

Requirements: Node.js and npm.

1. Open this folder in VS Code.
2. Open Terminal > New Terminal.
3. Run: npm install
4. Run: npm start
5. Open http://localhost:3000 in your browser.

To let people on the same Wi-Fi draw together, give them your computer's local IP address and port 3000 (your firewall may need to allow access).
For people on the internet, deploy this Node.js project to a hosting service that supports WebSockets and persistent file storage. Share the hosted website link.

Everyone using the same server draws on the same canvas in real time.
Drawings are saved to drawing.json on the server. Save PNG downloads a snapshot.
The server stores up to 25,000 strokes; older strokes eventually expire.
The countdown follows each visitor's local time zone.
This is a simple public drawing room, not a moderated production service.
