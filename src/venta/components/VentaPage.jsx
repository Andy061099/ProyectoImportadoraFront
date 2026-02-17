// src/venta/components/VentaPage.jsx
import React, { useState, useContext } from "react";
import { AuthContext } from "../../auth/AuthContext.jsx";
import VentaList from "./VentaList.jsx";
import VentaAddPage from "./VentaAddPage.jsx";
import VentaDetallesModal from "./VentaDetallesModal.jsx";
import ConsignacionPage from "../../consignacion/components/ConsignacionPage.jsx"; // 👈 NUEVO

export default function VentaPage() {
    const { user } = useContext(AuthContext);
    const [refreshKey, setRefreshKey] = useState(0);
    const [creandoVenta, setCreandoVenta] = useState(false);
    const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
    const [viendoConsignacion, setViendoConsignacion] = useState(null); // 👈 NUEVO

    const handleVerDetalles = (venta) => {
        setVentaSeleccionada(venta);
    };

    const handleCerrarDetalles = () => {
        setVentaSeleccionada(null);
    };

    const handleVerConsignaciones = (venta) => {
        setViendoConsignacion(venta); // 👈 NUEVO
    };

    const handleVolverDeConsignacion = () => {
        setViendoConsignacion(null); // 👈 NUEVO
        setRefreshKey(prev => prev + 1); // Refrescar lista de ventas
    };

    const handleCrearVenta = () => {
        setCreandoVenta(true);
    };

    const handleVolverDeCrear = () => {
        setCreandoVenta(false);
    };

    const handleSuccessCrear = () => {
        setRefreshKey(prev => prev + 1);
    };

    // 👇 NUEVO: Si está viendo consignación, mostrar esa página
    if (viendoConsignacion) {
        return (
            <ConsignacionPage
                venta={viendoConsignacion}
                onVolver={handleVolverDeConsignacion}
            />
        );
    }

    // Si está creando venta, mostrar la página completa
    if (creandoVenta) {
        return (
            <VentaAddPage
                user={user}
                onVolver={handleVolverDeCrear}
                onSuccess={handleSuccessCrear}
            />
        );
    }

    // Si no, mostrar la lista de ventas
    return (
        <>
            <div className="page-header">
                <h2>Ventas</h2>
                <button className="btn-primary" onClick={handleCrearVenta}>
                    + Nueva Venta
                </button>
            </div>

            <VentaList
                onVerDetalles={handleVerDetalles}
                onVerConsignaciones={handleVerConsignaciones}
                refreshKey={refreshKey}
            />

            {ventaSeleccionada && (
                <VentaDetallesModal
                    venta={ventaSeleccionada}
                    onClose={handleCerrarDetalles}
                />
            )}
        </>
    );
}