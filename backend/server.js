const express = require('express');
const cors = require('cors');
const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Sample data (you can replace this with your actual data loading logic)
let data = [];

// Load data from Excel file
function loadDataFromExcel() {
  try {
    const workbook = XLSX.readFile('data.xlsx'); 
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    data = XLSX.utils.sheet_to_json(worksheet);
    console.log(`Loaded ${data.length} records`);
  } catch (error) {
    console.log('Excel file not found, using sample data');
    // Sample data structure
    data = [
        {
          Date: '2025-03-12',
          'Category Filter': 'BAN',
          'Branch Filter': '01-SE',
          SupplierAlias: 'JPR-BTP',
          Article: 'Article-001',
          'Net Sales Quantity': 10,
          'Net Amount': 5000
        },
        {
          Date: '2025-03-13',
          'Category Filter': 'BAN',
          'Branch Filter': '02-NE',
          SupplierAlias: 'JPR-BTP',
          Article: 'Article-002',
          'Net Sales Quantity': 5,
          'Net Amount': 2500
        },
        {
          Date: '2025-03-14',
          'Category Filter': 'KU2PM',
          'Branch Filter': '01-SE',
          SupplierAlias: 'CAL-TRF',
          Article: 'Article-003',
          'Net Sales Quantity': 8,
          'Net Amount': 4000
        }
      ];
  }
}

// Initialize data
loadDataFromExcel();

// API Routes
app.get('/api/data', (req, res) => {
  const { category, branch, supplier } = req.query;
  
  let filteredData = [...data];
  
  if (category) {
    filteredData = filteredData.filter(item => 
      item.Category === category
    );
  }
  
  if (branch) {
    filteredData = filteredData.filter(item => 
      item.Branch === branch
    );
  }
  
  if (supplier) {
    filteredData = filteredData.filter(item => 
      item.Supplier === supplier
    );
  }
  
  // Calculate totals
  const totalQuantity = filteredData.reduce((sum, item) => sum + (item['Net Sales Quantity'] || 0), 0);
  const totalAmount = filteredData.reduce((sum, item) => sum + (item['Net Amount'] || 0), 0);
  
  res.json({
    data: filteredData,
    totalQuantity,
    totalAmount,
    count: filteredData.length
  });
});

// Get unique filter values with counts
app.get('/api/filters', (req, res) => {
  const categories = [...new Set(data.map(item => item.Category).filter(Boolean))];
  const branches = [...new Set(data.map(item => item.Branch).filter(Boolean))];
  const suppliers = [...new Set(data.map(item => item.Supplier).filter(Boolean))];
  
  // Get counts for each filter option
  const categoryOptions = categories.map(cat => ({
    value: cat,
    count: data.filter(item => item.Category === cat).length
  }));
  
  const branchOptions = branches.map(branch => ({
    value: branch,
    count: data.filter(item => item.Branch === branch).length
  }));
  
  const supplierOptions = suppliers.map(supplier => ({
    value: supplier,
    count: data.filter(item => item.Supplier === supplier).length
  }));
  
  res.json({
    categories: categoryOptions,
    branches: branchOptions,
    suppliers: supplierOptions
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
