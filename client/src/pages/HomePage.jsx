import React, { useState, useEffect } from "react";
import Layout from "./../components/Layout/Layout";
import axios from "axios";
import { getAuth } from "firebase/auth";
import { FaPlus } from "react-icons/fa";
import { Card, Button, Row, Col, DatePicker, Select, Modal, Input, message } from "antd"; // Added Select, Modal, Input
import TransactionChart from "../components/TransactionChart";
import moment from "moment";

const { RangePicker } = DatePicker;
const { Option } = Select; // Destructure Option from Select

const HomePage = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [showChart, setShowChart] = useState(false);
  const [customRange, setCustomRange] = useState([]);
  const [activeRange, setActiveRange] = useState(null);

  const auth = getAuth();
  // Get user from localStorage (Django user object)
  const [user, setUser] = useState(null);
  
  // Load user from localStorage on component mount
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);
  
  const username = user?.name || user?.displayName || (user?.email ? user.email.split("@")[0] : "User");

  const categories = [
    "Food", "Education", "Salary", "Travel", "Shopping",
    "Exam Fees", "Bills", "Rent", "Medical", "Groceries",
    "Entertainment", "Fuel", "Investment", "Insurance", "EMI",
    "Subscriptions", "Gifts", "Charity", "Clothes", "Others"
  ];

  // Fetch user-specific transactions
  useEffect(() => {
    if (!user) return;
    
    // Debug: Log user object to see its structure
    console.log("User object:", user);
    console.log("User ID:", user.id);
    
    // Check if user has id field, if not, try to get it from the backend
    if (!user.id) {
      console.error("User ID is undefined! User object:", user);
      return;
    }
    
    axios
      .get(`http://localhost:8000/api/v1/transactions/${user.id}`)
      .then(res => {
        setTransactions(res.data);
        setFilteredTransactions(res.data);
      })
      .catch(err => console.error("Error fetching transactions:", err));
  }, [user]);

  // Add new transaction
  const handleAdd = async (e) => {
    e.preventDefault();
    if (!user) return alert("Please log in first.");

    // Debug: Log user object and check for ID
    console.log("Adding transaction for user:", user);
    console.log("User ID:", user.id);
    
    if (!user.id) {
      console.error("User ID is undefined! Cannot add transaction.");
      alert("User ID is missing. Please log in again.");
      return;
    }

    const newTransaction = {
      userId: user.id,
      amount,
      description,
      category,
      date,
    };

    console.log("Sending transaction:", newTransaction);

    try {
      const res = await axios.post("http://localhost:8000/api/v1/transactions", newTransaction);
      console.log("Transaction added successfully:", res.data);
      const updatedTransactions = [...transactions, res.data];
      setTransactions(updatedTransactions);
      setFilteredTransactions(updatedTransactions);
      setAmount("");
      setDescription("");
      setCategory("Food");
      setDate("");
      setShowForm(false);
    } catch (error) {
      console.error("Error adding transaction:", error);
      alert("Failed to add transaction. Check console for details.");
    }
  };

  // Delete a transaction
  const handleDelete = async (txId) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await axios.delete(`http://localhost:8000/api/v1/transactions/item/${txId}/`);
      const updated = transactions.filter(t => Number(t.id) !== Number(txId));
      setTransactions(updated);
      setFilteredTransactions(updated);
    } catch (err) {
      console.error('Error deleting transaction:', err);
      alert('Failed to delete transaction. See console.');
    }
  };

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [editAmount, setEditAmount] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("Food");
  const [editDate, setEditDate] = useState("");

  const handleOpenEdit = (tx) => {
    setEditingTx(tx);
    setEditAmount(tx.amount);
    setEditDescription(tx.description || "");
    setEditCategory(tx.category || "Food");
    setEditDate(tx.date ? moment(tx.date).format('YYYY-MM-DD') : "");
    setShowEditModal(true);
  };

  const handleUpdate = async () => {
    if (!editingTx) return;
    const payload = {
      amount: editAmount,
      description: editDescription,
      category: editCategory,
      date: editDate,
    };

    try {
      const res = await axios.put(`http://localhost:8000/api/v1/transactions/item/${editingTx.id}/`, payload);
      const updated = transactions.map(t => (Number(t.id) === Number(editingTx.id) ? res.data : t));
      setTransactions(updated);
      setFilteredTransactions(updated);
      setShowEditModal(false);
      setEditingTx(null);
      message.success('Transaction updated');
    } catch (err) {
      console.error('Error updating transaction:', err);
      message.error('Failed to update transaction');
    }
  };

  // Summary calculations
  const totalIncome = transactions
    .filter(t => Number(t.amount) > 0)
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const totalExpense = transactions
    .filter(t => Number(t.amount) < 0)
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const balance = totalIncome + totalExpense;

  // Filter transactions by time range for analytics
  const filterTransactions = (rangeType) => {
    const now = new Date();
    let filtered = [];

    switch (rangeType) {
      case "week":
        filtered = transactions.filter(t => (now - new Date(t.date)) / (1000 * 60 * 60 * 24) <= 7);
        break;
      case "month":
        filtered = transactions.filter(t => (now - new Date(t.date)) / (1000 * 60 * 60 * 24) <= 30);
        break;
      case "year":
        filtered = transactions.filter(t => (now - new Date(t.date)) / (1000 * 60 * 60 * 24) <= 365);
        break;
      case "custom":
        if (customRange.length === 2) {
          const start = customRange[0].toDate();
          const end = customRange[1].toDate();
          filtered = transactions.filter(t => {
            const tDate = new Date(t.date);
            // Ensure date comparison includes the entire end day
            return tDate >= start && tDate <= end.setHours(23, 59, 59, 999);
          });
        } else {
          alert("Please select a date range!");
          return;
        }
        break;
      default:
        filtered = transactions;
    }

    setFilteredTransactions(filtered);
    setShowChart(true);
  };

  return (
    <Layout>
      <div className="container mt-4 position-relative">
        <h1 className="text-center mb-4">💰 Expense Manager</h1>
        
        {/* Summary Cards */}
        <Row gutter={[16, 16]} className="mb-4">
          {/* Total Income Card */}
          <Col xs={24} sm={24} md={8}>
            {/* 💡 FIX: Added className="dark-text" to force dark text color */}
            <Card className="dark-text text-center">
              <h5>Total Income</h5>
              <h3 className="text-success">₹{totalIncome}</h3>
            </Card>
          </Col>
          
          {/* Total Expense Card */}
          <Col xs={24} sm={24} md={8}>
            {/* 💡 FIX: Added className="dark-text" */}
            <Card className="dark-text text-center">
              <h5>Total Expense</h5>
              <h3 className="text-danger">₹{Math.abs(totalExpense)}</h3>
            </Card>
          </Col>
          
          {/* Balance Card */}
          <Col xs={24} sm={24} md={8}>
            {/* 💡 FIX: Added className="dark-text" */}
            <Card className="dark-text text-center">
              <h5>Balance</h5>
              <h3 className="text-primary">₹{balance}</h3>
            </Card>
          </Col>
        </Row>

        {/* Analytics Section */}
        {/* 💡 FIX: Added className="dark-text" to force dark text color */}
        <Card title="📊 Analytics" className="mb-4 dark-text">
          <Row gutter={[16, 16]} align="middle">
            <Col>
              <Button
                type={activeRange === "week" ? "primary" : "default"}
                onClick={() => {
                  if (showChart && activeRange === "week") {
                    setShowChart(false);
                    setActiveRange(null);
                  } else {
                    filterTransactions("week");
                    setActiveRange("week");
                  }
                }}
              >
                Past Week
              </Button>
            </Col>
            <Col>
              <Button
                type={activeRange === "month" ? "primary" : "default"}
                onClick={() => {
                  if (showChart && activeRange === "month") {
                    setShowChart(false);
                    setActiveRange(null);
                  } else {
                    filterTransactions("month");
                    setActiveRange("month");
                  }
                }}
              >
                Past Month
              </Button>
            </Col>
            <Col>
              <Button
                type={activeRange === "year" ? "primary" : "default"}
                onClick={() => {
                  if (showChart && activeRange === "year") {
                    setShowChart(false);
                    setActiveRange(null);
                  } else {
                    filterTransactions("year");
                    setActiveRange("year");
                  }
                }}
              >
                Past Year
              </Button>
            </Col>
            <Col>
              <RangePicker
                value={customRange}
                onChange={(dates) => setCustomRange(dates)}
                format="YYYY-MM-DD"
              />
            </Col>
            <Col>
              <Button
                type={activeRange === "custom" ? "primary" : "default"}
                onClick={() => {
                  if (showChart && activeRange === "custom") {
                    setShowChart(false);
                    setActiveRange(null);
                  } else {
                    filterTransactions("custom");
                    setActiveRange("custom");
                  }
                }}
              >
                Custom
              </Button>
            </Col>
          </Row>

          {showChart && filteredTransactions.length > 0 ? (
            <div className="mt-4">
              <TransactionChart transactions={filteredTransactions} />
            </div>
          ) : showChart ? (
            <p className="mt-4 text-muted">No transactions in selected range.</p>
          ) : null}
        </Card>

        {/* Transactions Table */}
        {/* 💡 FIX: Added className="dark-text" to force dark text color on the white table container */}
        <Card title="🧾 Your Transactions" className="mb-5 dark-text">
          {transactions.length === 0 ? (
            <p className="text-muted">No transactions yet.</p>
          ) : (
            <div className="table-responsive"> {/* Ensure table is responsive */}
              <table className="table table-striped mt-3">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Amount</th>
                    <th>Description</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td className={Number(t.amount) > 0 ? "text-success" : "text-danger"}>
                        ₹{t.amount}
                      </td>
                      <td>{t.description}</td>
                      <td>{t.category}</td>
                      <td>{moment(t.date).format("YYYY-MM-DD")}</td>
                      <td>
                        <div style={{display: 'flex', gap: '8px'}}>
                          <button className="btn btn-sm btn-primary" onClick={() => handleOpenEdit(t)}>Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t.id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Floating Add Button */}
        <button
          className="btn btn-success rounded-circle shadow"
          style={{
            position: "fixed",
            bottom: "30px",
            right: "30px",
            width: "60px",
            height: "60px",
            fontSize: "20px"
          }}
          onClick={() => setShowForm(!showForm)}
        >
          <FaPlus />
        </button>

        {/* Add Transaction Modal/Form */}
        {showForm && (
          // 💡 FIX: Added dark-text to form wrapper for visible text
          <div
            className="card p-4 shadow-lg dark-text" 
            style={{
              position: "fixed",
              bottom: "100px",
              right: "30px",
              width: "350px",
              zIndex: 1000,
              backgroundColor: "white",
              borderRadius: "10px"
            }}
          >
            <h5 className="text-center mb-3">Add Transaction</h5>
            <form onSubmit={handleAdd}>
              {/* Note: The inputs themselves will still use the dark theme, but the form text will be dark */}
              <div className="mb-3">
                <input
                  type="number"
                  className="form-control"
                  placeholder="Amount (+income, -expense)"
                  name="amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                {/* Replaced select with Ant Design Select for better theme compatibility */}
                <Select
                  value={category}
                  onChange={setCategory}
                  style={{ width: '100%' }}
                >
                  {categories.map((c, i) => (
                    <Option key={i} value={c}>{c}</Option>
                  ))}
                </Select>
              </div>
              <div className="mb-3">
                <input
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-success w-100">
                Add
              </button>
            </form>
          </div>
        )}
        {/* Edit Transaction Modal */}
        <Modal
          title="Edit Transaction"
          visible={showEditModal}
          onOk={handleUpdate}
          onCancel={() => { setShowEditModal(false); setEditingTx(null); }}
          okText="Update"
        >
          <div className="mb-2">
            <label>Amount</label>
            <Input value={editAmount} onChange={(e) => setEditAmount(e.target.value)} />
          </div>
          <div className="mb-2">
            <label>Description</label>
            <Input value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
          </div>
          <div className="mb-2">
            <label>Category</label>
            <Select value={editCategory} onChange={setEditCategory} style={{ width: '100%' }}>
              {categories.map((c, i) => (
                <Option key={i} value={c}>{c}</Option>
              ))}
            </Select>
          </div>
          <div className="mb-2">
            <label>Date</label>
            <input type="date" className="form-control" value={editDate} onChange={(e) => setEditDate(e.target.value)} />
          </div>
        </Modal>
      </div>
    </Layout>
  );
};

export default HomePage;