import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase (We will set these keys in Step 2)
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export default function SupplierSheet() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    let { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('product_name', { ascending: true });
    
    if (error) console.log("error", error);
    else {
      setData(products);
      setLoading(false);
    }
  }

  // This function handles the "Excel-style" live update
  async function updateCell(id, column, value) {
    const { error } = await supabase
      .from('products')
      .update({ [column]: value })
      .eq('id', id);

    if (error) alert("Error saving data!");
    else {
        // Optimistic UI update
        setData(data.map(item => item.id === id ? { ...item, [column]: value } : item));
    }
  }

  if (loading) return <div className="p-10">Loading Supplier Data...</div>;

  return (
    <div className="p-4 overflow-x-auto">
      <h1 className="text-2xl font-bold mb-4 text-gray-800">Supplier Portal: Data Input</h1>
      <table className="min-w-full border-collapse border border-gray-300 shadow-sm">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left sticky left-0 bg-gray-100">Product Name</th>
            <th className="border p-2 text-left">EAN</th>
            <th className="border p-2 text-left bg-blue-50">Test Date (Input)</th>
            <th className="border p-2 text-left bg-blue-50">Test Result (Input)</th>
            <th className="border p-2 text-left bg-blue-50">DOC Link</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="border p-2 font-medium sticky left-0 bg-white">{item.product_name}</td>
              <td className="border p-2 text-gray-600">{item.ean}</td>
              {/* Editable Cell for Date */}
              <td className="border p-0">
                <input 
                  type="date"
                  className="w-full p-2 outline-none focus:bg-blue-100 transition-colors"
                  defaultValue={item.test_date}
                  onBlur={(e) => updateCell(item.id, 'test_date', e.target.value)}
                />
              </td>
              {/* Editable Cell for Result */}
              <td className="border p-0">
                <select 
                  className="w-full p-2 outline-none focus:bg-blue-100 transition-colors bg-transparent"
                  defaultValue={item.test_result}
                  onChange={(e) => updateCell(item.id, 'test_result', e.target.value)}
                >
                  <option value="Pending">Pending</option>
                  <option value="Pass">Pass</option>
                  <option value="Fail">Fail</option>
                  <option value="In Progress">In Progress</option>
                </select>
              </td>
              {/* Editable Cell for Link */}
              <td className="border p-0">
                <input 
                  type="text"
                  placeholder="Paste URL..."
                  className="w-full p-2 outline-none focus:bg-blue-100 transition-colors"
                  defaultValue={item.doc_upload_link}
                  onBlur={(e) => updateCell(item.id, 'doc_upload_link', e.target.value)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
