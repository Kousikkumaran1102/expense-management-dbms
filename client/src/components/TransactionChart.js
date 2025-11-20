 // src/components/TransactionChart.js
import React from "react";
import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const TransactionChart = ({ transactions }) => {
  // Aggregate amounts by category for Income and Expense separately
  const categoryIncome = {};
  const categoryExpense = {};

  transactions.forEach(t => {
    const amt = Number(t.amount);
    if (amt > 0) {
      if (!categoryIncome[t.category]) categoryIncome[t.category] = 0;
      categoryIncome[t.category] += amt;
    } else if (amt < 0) {
      if (!categoryExpense[t.category]) categoryExpense[t.category] = 0;
      categoryExpense[t.category] += Math.abs(amt);
    }
  });

  const categories = Array.from(new Set([
    ...Object.keys(categoryIncome),
    ...Object.keys(categoryExpense)
  ]));

  const incomeData = categories.map(cat => categoryIncome[cat] || 0);
  const expenseData = categories.map(cat => categoryExpense[cat] || 0);

  const backgroundColors = categories.map(cat => 
    categoryIncome[cat] ? "#36A2EB" : "#FF6384"
  );

  const data = {
    labels: categories,
    datasets: [
      {
        label: "Income vs Expense",
        data: incomeData.map((val, i) => val + expenseData[i]),
        backgroundColor: backgroundColors,
        hoverOffset: 10,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // allows custom height
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  return (
    <div style={{ width: "100%", maxWidth: "500px", height: "400px", margin: "0 auto" }}>
      <Pie data={data} options={options} />
    </div>
  );
};

export default TransactionChart;
