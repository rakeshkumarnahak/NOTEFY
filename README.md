# TakeNote Backend

Backend for a Q&A Note Taking System.

## Setup

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Configure environment variables:
    - Copy `.env.example` to `.env` (already created)
    - Update `MONGO_URI` if needed.

3.  Run the server:
    ```bash
    npm run dev
    ```

## API Endpoints

### Authentication
- `POST /api/auth/register`: Register a new user.
- `POST /api/auth/login`: Login and get a JWT.

### Notebooks
- `POST /api/notebooks`: Create a notebook.
- `GET /api/notebooks`: Get all notebooks for the logged-in user.
- `GET /api/notebooks/:id`: Get a specific notebook.
- `PUT /api/notebooks/:id`: Update a notebook.
- `DELETE /api/notebooks/:id`: Delete a notebook.

### Notes
- `POST /api/notes`: Create a note (requires `notebookId`).
- `GET /api/notes/notebook/:notebookId`: Get notes for a notebook.
- `PUT /api/notes/:id`: Update a note.
- `DELETE /api/notes/:id`: Delete a note.

## Testing

You can use Postman or curl to test the endpoints. Ensure you include the `Authorization` header with the Bearer token for protected routes.
