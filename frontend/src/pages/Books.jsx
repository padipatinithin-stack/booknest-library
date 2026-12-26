
import "./Books.css";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const initialForm = {
  title: "",
  author: "",
  category: "",
  isbn: "",
  description: "",
  price: "",
  totalCopies: "1",
  availableCopies: "1"
};

function Books() {
  const navigate = useNavigate();

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const fetchBooks = async () => {
    try {
      const response = await api.get("/books");
      const data = response.data.books || response.data;

      setBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to load books."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    const bookData = {
      ...formData,
      price: Number(formData.price),
      totalCopies: Number(formData.totalCopies),
      availableCopies: Number(formData.availableCopies)
    };

    if (bookData.availableCopies > bookData.totalCopies) {
      setMessage("Available copies cannot exceed total copies.");
      return;
    }

    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, bookData);
        setMessage("Book updated successfully!");
      } else {
        await api.post("/books", bookData);
        setMessage("Book added successfully!");
      }

      setFormData(initialForm);
      setEditingId(null);
      await fetchBooks();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Operation failed."
      );
    }
  };

  const handleEdit = (book) => {
    setEditingId(book._id);

    setFormData({
      title: book.title || "",
      author: book.author || "",
      category: book.category || "",
      isbn: book.isbn || "",
      description: book.description || "",
      price: String(book.price ?? ""),
      totalCopies: String(book.totalCopies ?? 1),
      availableCopies: String(book.availableCopies ?? 0)
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => {
    setEditingId(null);
    setFormData(initialForm);
    setMessage("");
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this book?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/books/${id}`);

      setMessage("Book deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setFormData(initialForm);
      }

      await fetchBooks();

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to delete book."
      );
    }
  };

  return (
    <div className="books-container">
      <h1>Book Management</h1>

      <button
        className="back-button"
        onClick={() => navigate("/admin-dashboard")}
      >
        ← Back to Dashboard
      </button>

      <h2>{editingId ? "Edit Book" : "Add New Book"}</h2>

      <form className="book-form" onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Book Title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <input
          name="author"
          placeholder="Author"
          value={formData.author}
          onChange={handleChange}
          required
        />

        <input
          name="category"
          placeholder="Category"
          value={formData.category}
          onChange={handleChange}
          required
        />

        <input
          name="isbn"
          placeholder="ISBN"
          value={formData.isbn}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Book Description"
          value={formData.description}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Price"
          min="0"
          value={formData.price}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="totalCopies"
          placeholder="Total Copies"
          min="1"
          value={formData.totalCopies}
          onChange={handleChange}
          required
        />

        <input
          type="number"
          name="availableCopies"
          placeholder="Available Copies"
          min="0"
          value={formData.availableCopies}
          onChange={handleChange}
          required
        />

        <button type="submit">
          {editingId ? "Update Book" : "Add Book"}
        </button>

        {editingId && (
          <button type="button" onClick={handleCancel}>
            Cancel Edit
          </button>
        )}
      </form>

      {message && (
        <p className="book-message">{message}</p>
      )}

      <hr />

      <h2>All Books</h2>

      {loading ? (
        <p>Loading books...</p>
      ) : books.length === 0 ? (
        <p>No books available.</p>
      ) : (
        <div className="books-table-wrapper">
          <table className="books-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Category</th>
                <th>Available Copies</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.category}</td>
                  <td>{book.availableCopies}</td>
                  <td>
                    <button onClick={() => handleEdit(book)}>
                      Edit
                    </button>

                    <button onClick={() => handleDelete(book._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Books;
