import "./Sidebar.css";

export default function Sidebar({ activeMenu, setActiveMenu, logout }) {
    return (
        <aside className="sidebar">
            <h2 className="sidebar-title">Importadora</h2>

            <nav className="sidebar-nav">
                <div
                    className={`sidebar-item ${activeMenu === "dashboard" ? "active" : ""}`}
                    onClick={() => setActiveMenu("dashboard")}
                >
                    Dashboard
                </div>

                <div
                    className={`sidebar-item ${activeMenu.startsWith("misAlmacenes") || activeMenu === "almacenes" || activeMenu === "movimientos" || activeMenu === "otrasOpciones" ? "active" : ""}`}
                    onClick={() => setActiveMenu("misAlmacenes")}
                >
                    Mis Almacenes
                </div>

                {(activeMenu.startsWith("misAlmacenes") || activeMenu === "almacenes" || activeMenu === "movimientos" || activeMenu === "otrasOpciones") && (
                    <div className="sidebar-submenu">
                        <div
                            className={`sidebar-subitem ${activeMenu === "almacenes" ? "active" : ""}`}
                            onClick={() => setActiveMenu("almacenes")}
                        >
                            Almacenes
                        </div>

                        <div
                            className={`sidebar-subitem ${activeMenu === "movimientos" ? "active" : ""}`}
                            onClick={() => setActiveMenu("movimientos")}
                        >
                            Movimientos
                        </div>

                        <div
                            className={`sidebar-subitem ${activeMenu === "otrasOpciones" ? "active" : ""}`}
                            onClick={() => setActiveMenu("otrasOpciones")}
                        >
                            Otras opciones
                        </div>
                    </div>
                )}

                <div
                    className={`sidebar-item ${activeMenu === "cargas" || activeMenu === "contenedores" ? "active" : ""}`}
                    onClick={() => setActiveMenu("cargas")}
                >
                    Cargas
                </div>

                {(activeMenu === "cargas" || activeMenu === "contenedores") && (
                    <div className="sidebar-submenu">
                        <div
                            className={`sidebar-subitem ${activeMenu === "contenedores" ? "active" : ""}`}
                            onClick={() => setActiveMenu("contenedores")}
                        >
                            Contenedores
                        </div>
                    </div>
                )}

                <div
                    className={`sidebar-item ${activeMenu === "productos" ? "active" : ""}`}
                    onClick={() => setActiveMenu("productos")}
                >
                    Productos
                </div>

                <div
                    className={`sidebar-item ${activeMenu === "gestionVentas" || activeMenu === "ventas" || activeMenu === "consignaciones" || activeMenu === "productosVendidos" ? "active" : ""}`}
                    onClick={() => setActiveMenu("gestionVentas")}
                >
                    Ventas
                </div>

                {(activeMenu === "gestionVentas" || activeMenu === "ventas" || activeMenu === "consignaciones" || activeMenu === "productosVendidos") && (
                    <div className="sidebar-submenu">
                        <div
                            className={`sidebar-subitem ${activeMenu === "ventas" ? "active" : ""}`}
                            onClick={() => setActiveMenu("ventas")}
                        >
                            Ventas
                        </div>

                        <div
                            className={`sidebar-subitem ${activeMenu === "consignaciones" ? "active" : ""}`}
                            onClick={() => setActiveMenu("consignaciones")}
                        >
                            Consignaciones
                        </div>

                        <div
                            className={`sidebar-subitem ${activeMenu === "productosVendidos" ? "active" : ""}`}
                            onClick={() => setActiveMenu("productosVendidos")}
                        >
                            Por Productos
                        </div>
                    </div>
                )}

                <div
                    className={`sidebar-item ${activeMenu === "gestionFinanciera" || activeMenu === "registrosFinancieros" || activeMenu === "cierresDiarios" ? "active" : ""}`}
                    onClick={() => setActiveMenu("gestionFinanciera")}
                >
                    Finanzas
                </div>

                {(activeMenu === "gestionFinanciera" || activeMenu === "registrosFinancieros" || activeMenu === "cierresDiarios") && (
                    <div className="sidebar-submenu">
                        <div
                            className={`sidebar-subitem ${activeMenu === "registrosFinancieros" ? "active" : ""}`}
                            onClick={() => setActiveMenu("registrosFinancieros")}
                        >
                            Registros Financieros
                        </div>

                        <div
                            className={`sidebar-subitem ${activeMenu === "cierresDiarios" ? "active" : ""}`}
                            onClick={() => setActiveMenu("cierresDiarios")}
                        >
                            Cierres Diarios
                        </div>
                    </div>
                )}

                <div
                    className={`sidebar-item ${activeMenu === "tasasCambiarias" ? "active" : ""}`}
                    onClick={() => setActiveMenu("tasasCambiarias")}
                >
                    Tasas Cambiarias
                </div>

                <div
                    className={`sidebar-item ${activeMenu === "usuarios" ? "active" : ""}`}
                    onClick={() => setActiveMenu("usuarios")}
                >
                    Usuarios
                </div>
            </nav>

            <button className="logout-btn" onClick={logout}>
                Cerrar sesión
            </button>
        </aside>
    );
}