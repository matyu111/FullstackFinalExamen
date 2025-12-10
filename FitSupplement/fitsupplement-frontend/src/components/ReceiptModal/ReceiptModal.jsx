import React, { useEffect, useRef } from 'react';
import './ReceiptModal.css';

const ReceiptModal = ({ isOpen, onClose, order }) => {
  const printRef = useRef();

  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    const content = printRef.current?.innerHTML || '';
    const win = window.open('', '_blank', 'width=800,height=600');
    win.document.write(`<!doctype html><html><head><title>Boleta ${order.id}</title>`);
    win.document.write('<meta charset="utf-8"/>');
    win.document.write('<style>body{font-family: Arial, Helvetica, sans-serif;padding:20px;} .header{display:flex;justify-content:space-between;align-items:center;} .total{font-weight:700;font-size:1.2rem;margin-top:12px;} table{width:100%;border-collapse:collapse;margin-top:12px;} th,td{border:1px solid #ddd;padding:8px;text-align:left;} </style>');
    win.document.write('</head><body>');
    win.document.write(content);
    win.document.write('</body></html>');
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); win.close(); }, 300);
  };

  return (
    <div className="receipt-overlay" role="dialog" aria-modal="true">
      <div className="receipt-content">
        <button className="receipt-close" onClick={onClose}>✕</button>
        <div className="receipt-inner" ref={printRef}>
          <div className="receipt-header">
            <div>
              <h2>Boleta de compra</h2>
              <div>Orden: <strong>{order.id}</strong></div>
              <div>Cliente: <strong>{order.user?.nombre || order.user?.email || order.userName || order.userId || '-'}</strong></div>
              <div>Fecha: <strong>{new Date(order.fechaCompra || order.createdAt || Date.now()).toLocaleString()}</strong></div>
            </div>
            <div className="receipt-logo">NeuroVision</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((it, idx) => {
                // backend OrderItem shape: { product: { nombre }, cantidad, precioUnitario, precioTotal }
                const prodName = it.product?.nombre || it.product?.name || it.name || it.productName || it.productId || 'Producto';
                const qty = it.cantidad ?? it.quantity ?? 1;
                const unit = Number(it.precioUnitario ?? it.unitPrice ?? it.price ?? (it.precioTotal ? it.precioTotal / qty : 0));
                const lineTotal = Number(it.precioTotal ?? (unit * qty));
                return (
                  <tr key={idx}>
                    <td>{prodName}</td>
                    <td>{qty}</td>
                    <td>${unit.toFixed(2)}</td>
                    <td>${lineTotal.toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="receipt-totals">
            <div>Subtotal: ${Number(order.subtotal || 0).toFixed(2)}</div>
            <div>IVA (19%): ${Number(order.tax || 0).toFixed(2)}</div>
            <div className="total">Total: ${Number(order.total || 0).toFixed(2)}</div>
          </div>
        </div>

        <div className="receipt-actions">
          <button className="btn-print" onClick={handlePrint}>Imprimir / Guardar PDF</button>
          <button className="btn-close" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
};

export default ReceiptModal;
