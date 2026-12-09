4. HTTP, JSON and APIs — Complete Explanation
This section teaches you how applications communicate with each other over the internet.

The key idea is:

An API allows one application to request information or services from another application. HTTP is the communication protocol, and JSON is a common format for exchanging data.

For example, in your Odoo 19 project:
- Next.js can request customer or inventory information.
- FastAPI can receive the request.
- FastAPI can communicate with Odoo.
- Odoo returns data.
- FastAPI sends the result back as JSON.
Let's understand each concept.
1. What is HTTP?
HTTP stands for Hypertext Transfer Protocol.

It defines how a client and server communicate.
- Client: The application making a request (browser, Python, Next.js, Claude).
- Server: The application receiving the request (GitHub API, FastAPI, Odoo).
Example:
Client  ───── HTTP Request ─────> Server
Client  <──── HTTP Response ───── Server


When you open a website, your browser sends an HTTP request to its server. The server processes it and sends back an HTTP response.

HTTPS is HTTP protected by TLS encryption.
2. Parts of an HTTP request
An HTTP request contains five important elements.
Element	Meaning	Example
Method	What action you want	GET
URL	Where you want to send the request	https://api.github.com/repos/panaversity/learn-mcp
Headers	Additional information	Accept: application/json
Body	Data sent to the server	JSON containing customer details
Protocol	Communication version	HTTP/1.1 or HTTP/2

A. Method
The HTTP method tells the server what operation the client wants.

Common methods:
Method	Purpose	Example
GET	Retrieve information	Get product stock
POST	Create or submit data	Create a sales order
PUT	Replace a resource	Replace customer details
PATCH	Partially update a resource	Update customer email
DELETE	Delete a resource	Delete a test record

Example:
GET https://api.github.com/repos/panaversity/learn-mcp


This asks GitHub to retrieve repository information.
B. URL
URL means Uniform Resource Locator.

It identifies the resource you want to access.

Example:
https://api.github.com/repos/panaversity/learn-mcp


Breakdown:
Part	Value	Meaning
Scheme	https	Secure communication
Domain	api.github.com	GitHub API server
Path	/repos/panaversity/learn-mcp	Specific repository

C. Headers
Headers provide additional information about the request or response.

Example:
Accept: application/json
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json


These headers communicate:
- Accept: The response format the client prefers.
- Authorization: Credentials used to authenticate the request.
- Content-Type: The format of the request body.
D. Body
The body contains the actual data being sent.

For example, when creating a customer through an API:
{
  "name": "Ahmed",
  "email": "ahmed@example.com"
}


A GET request commonly has no body, while POST and PUT requests often include one.
3. Parts of an HTTP response
After receiving a request, the server sends an HTTP response.

An HTTP response contains:
Element	Meaning	Example
Status line	Result of request	HTTP/2 200
Headers	Information about response	content-type: application/json
Body	Actual returned data	JSON repository information

A. Status code
The status code tells you whether the request succeeded or failed.

These are the most important codes to understand:
Code	Meaning	Explanation
200	OK	Request succeeded
201	Created	Resource successfully created
204	No Content	Successful request, no response body
400	Bad Request	Invalid request
401	Unauthorized	Missing or invalid authentication
403	Forbidden	Access denied
404	Not Found	Requested resource doesn't exist
500	Internal Server Error	Server encountered an error
503	Service Unavailable	Server temporarily unavailable

For example:
HTTP/2 200


Means GitHub successfully processed your request.
B. Response headers
Example:
content-type: application/json; charset=utf-8


This tells you that the response body contains JSON data.

Other common response headers include:
- content-length: Size of the response body.
- cache-control: Caching instructions.
- date: Date and time of the response.
- server: Server information.
C. Response body
The response body contains the actual information returned by the API.

For example:
{
  "id": 123456,
  "name": "learn-mcp",
  "full_name": "panaversity/learn-mcp",
  "default_branch": "main",
  "private": false
}


This is JSON.
4. What is JSON?
JSON stands for JavaScript Object Notation.

It is a lightweight data format used to exchange information between applications.

Example:
{
  "sku": "A-1",
  "quantity": 5,
  "available": true,
  "warehouse": "Riyadh"
}


Understand its structure:
JSON element	Example	Meaning
String	"A-1"	Text
Number	5	Numeric value
Boolean	true	True or false
Array	[1, 2, 3]	List of values
Object	{"sku":"A-1"}	Collection of key-value pairs
Null	null	No value

Why is JSON important?

Suppose your Next.js application requests inventory from FastAPI.

FastAPI returns:
{
  "sku": "A-1",
  "onHand": 25
}


Your Next.js application reads the JSON and displays:
Product: A-1
Available Stock: 25


This is how different programming languages and applications exchange structured information.
5. What is Authorization: Bearer?
This is an important concept in API security.

Consider this HTTP header:
Authorization: Bearer YOUR_TOKEN


It means:
- Authorization: The request includes authentication credentials.
- Bearer: The authentication scheme.
- YOUR_TOKEN: The access token issued to the user or application.
The token proves that the requester has an authenticated identity and may have permission to access a resource.
Practical example
Suppose you want your FastAPI application to access a private GitHub repository.

Your request might contain:
GET /repos/myaccount/myrepo HTTP/1.1
Host: api.github.com
Authorization: Bearer ghp_your_token
Accept: application/json


GitHub checks the token and its permissions.

If authorized, it returns the requested information.

If the token is invalid or missing, it may return:
HTTP/2 401


Security rule
Never expose your access token in public code, GitHub repositories, screenshots, or frontend JavaScript. Store it securely in environment variables or a secrets manager.