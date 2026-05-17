import http.server
import smtplib
from email.message import EmailMessage
import urllib.parse
import socket
import sys

# --- CONFIG ---
GMAIL_USER = 'loveislam616@gmail.com'
GMAIL_PASSWORD = 'xhnscrwowuycqzrm'  # No spaces in app password
TO_EMAIL = 'buildixagency@gmail.com'

class ContactHandler(http.server.BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # Override to print to console
        print(format % args)
    
    def do_OPTIONS(self):
        # Pre-flight request support
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        print("Handled OPTIONS request from", self.client_address)

    def do_POST(self):
        print(f"Received POST request to {self.path} from {self.client_address}")
        
        # Add CORS headers - must be BEFORE sending response
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Content-type', 'application/json')
        
        if self.path == '/contact':
            try:
                content_length = int(self.headers['Content-Length'])
                post_data = self.rfile.read(content_length)
                data = urllib.parse.parse_qs(post_data.decode('utf-8'))
                print("Received form data:", data) # Debug log
                
                name = data.get('name', [''])[0]
                email = data.get('email', [''])[0]
                subject = data.get('subject', [''])[0]
                message = data.get('message', [''])[0]

                # Compose email
                email_message = EmailMessage()
                email_message['Subject'] = f'Contact Form: {subject}'
                email_message['From'] = GMAIL_USER
                email_message['To'] = TO_EMAIL
                email_message.set_content(f"""
Name: {name}
Email: {email}
Subject: {subject}
Message:
{message}
""")

                # Send email
                try:
                    with smtplib.SMTP_SSL('smtp.gmail.com', 465) as smtp:
                        print("Logging in to Gmail...") # Debug log
                        smtp.login(GMAIL_USER, GMAIL_PASSWORD)
                        print("Sending email...") # Debug log
                        smtp.send_message(email_message)
                        print("Email sent successfully!") # Debug log
                    
                    self.end_headers()
                    self.wfile.write(b'{"status": "success", "message": "Email sent successfully"}')
                except Exception as e:
                    print(f"Error sending email: {str(e)}") # Debug log
                    self.end_headers()
                    self.wfile.write(b'{"status": "error", "message": "Email error: %s"}' % str(e).encode())
            except Exception as e:
                print(f"Error processing form: {str(e)}")
                self.end_headers()
                self.wfile.write(b'{"status": "error", "message": "Server error: %s"}' % str(e).encode())
        else:
            self.end_headers()
            self.wfile.write(b'{"status": "error", "message": "Invalid endpoint"}')

def run_server(port=8080):
    try:
        # Use 0.0.0.0 to listen on all interfaces
        server_address = ('0.0.0.0', port)
        httpd = http.server.HTTPServer(server_address, ContactHandler)
        print(f"Server running on all interfaces at port {port}...")
        print(f"Local URL: http://127.0.0.1:{port}/contact")
        # Try to get the local IP for LAN access
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(("8.8.8.8", 80))
            local_ip = s.getsockname()[0]
            s.close()
            print(f"Network URL: http://{local_ip}:{port}/contact")
        except:
            pass
        
        httpd.serve_forever()
    except Exception as e:
        print(f"Server error: {e}")
        sys.exit(1)

if __name__ == '__main__':
    run_server(8080)
