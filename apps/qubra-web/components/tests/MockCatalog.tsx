import React, { useState, useEffect } from "react";
import { Loader2, ShoppingCart, Lock } from "lucide-react";

export function MockCatalog() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/tests/mock/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.products) setProducts(data.products);
      })
      .finally(() => setLoading(false));
  }, []);

  const handlePurchase = async (productId: string, method: "QUBITS" | "INR") => {
    try {
      const res = await fetch("/api/tests/mock/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, method }),
      });
      if (res.ok) {
        alert("Purchase successful!");
        window.location.reload();
      } else {
        const errorData = await res.json();
        alert(`Purchase failed: ${errorData.message}`);
      }
    } catch (e) {
      alert("Purchase failed");
    }
  };

  if (loading) {
    return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
      {products.map((product) => (
        <div key={product.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col">
          <div className="flex justify-between items-start mb-4">
            <h3 className="font-bold text-lg text-gray-900">{product.title}</h3>
            {product.hasAccess ? (
              <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">Purchased</span>
            ) : (
              <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded">{product.type}</span>
            )}
          </div>
          
          <div className="flex gap-4 text-sm text-gray-500 mb-6 font-medium">
            <span>{product.questionCount} Questions</span>
            <span>{product.durationMinutes} Mins</span>
          </div>

          <div className="mt-auto space-y-3">
            {product.hasAccess ? (
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors">
                Start Mock Test
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => handlePurchase(product.id, "QUBITS")}
                  className="flex-1 bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Lock size={16} /> {product.priceQubits} Qubits
                </button>
                <button
                  onClick={() => handlePurchase(product.id, "INR")}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors border border-gray-200"
                >
                  ₹{(product.pricePaise / 100).toFixed(2)}
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
