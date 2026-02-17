import { useEffect, useState, useContext, useCallback } from "react";
import { AuthContext } from "./auth/AuthContext.jsx";
import LoginForm from "./login/LoginForm.jsx";
import Sidebar from "./layout/Sidebar.jsx";
import { getAlmacenes } from "./almacen/api/getalalmacenes.api.js";
import AlmacenList from "./almacen/components/AlmacenList.jsx";
import AlmacenInfoModal from "./almacen/components/AlmacenInfoModal.jsx";
import AlmacenEditModal from "./almacen/components/AlmacenEditModal.jsx";
import AlmacenAddModal from "./almacen/components/AlmacenAddModal.jsx";
import InventarioPage from "./inventario/components/InventarioPage.jsx";
import MovimientosPage from "./movimiento/components/MovimientosPage.jsx";
import MovimientosGlobales from "./movimiento/components/MovimientosGlobales.jsx";
import MermasPage from "./merma/components/MermasPage.jsx";
import ContenedorList from "./contenedor/components/ContenedorList.jsx";
import ContenedorEditModal from "./contenedor/components/ContenedorEditModal.jsx";
import ContenedorAddModal from "./contenedor/components/ContenedorAddModal.jsx";
import CostosModal from "./contenedor/components/CostosModal.jsx";
import GananciasModal from "./contenedor/components/GananciasModal.jsx";
import DetallesPage from "./contenedor/components/DetallesPage.jsx";
import ProductoPage from "./producto/components/ProductoPage.jsx";
import VentaPage from "./venta/components/VentaPage.jsx";
import ConsignacionPage from "./venta/components/ConsignacionPage.jsx";
import ProductosVendidosPage from "./venta/components/ProductosVendidosPage.jsx";
import RegistroFinancieroPage from "./registroFinanciero/components/RegistroFinancieroPage.jsx";
import CierreDiarioPage from "./cierreDiario/components/CierreDiarioPage.jsx";
import TasaCambiariaPage from "./tasaCambiaria/components/TasaCambiariaPage.jsx";
import UsuarioPage from "./usuario/components/UsuarioPage.jsx";
import "./global.css";

export default function App() {
  const { user, logout } = useContext(AuthContext);

  const [almacenes, setAlmacenes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeMenu, setActiveMenu] = useState("dashboard");

  const [selectedAlmacen, setSelectedAlmacen] = useState(null);
  const [editandoAlmacen, setEditandoAlmacen] = useState(null);
  const [agregandoAlmacen, setAgregandoAlmacen] = useState(false);
  const [viendoInventario, setViendoInventario] = useState(null);
  const [viendoMovimientos, setViendoMovimientos] = useState(null);
  const [viendoMermas, setViendoMermas] = useState(null);

  // Estados para contenedores
  const [editandoContenedor, setEditandoContenedor] = useState(null);
  const [agregandoContenedor, setAgregandoContenedor] = useState(false);
  const [viendoCostos, setViendoCostos] = useState(null);
  const [viendoDetalles, setViendoDetalles] = useState(null);
  const [calculandoGanancias, setCalculandoGanancias] = useState(null);
  const [gananciasCallback, setGananciasCallback] = useState(null);
  const [refreshContenedores, setRefreshContenedores] = useState(0);

  const fetchAlmacenes = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    setError("");

    try {
      const data = await getAlmacenes();
      setAlmacenes(data);
    } catch (err) {
      console.error(err);
      setError("No se pudieron cargar los almacenes");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (activeMenu === "almacenes") {
      fetchAlmacenes();
      setViendoInventario(null);
      setViendoMovimientos(null);
      setViendoMermas(null);
    }
  }, [activeMenu, fetchAlmacenes]);

  const handleVerInfo = (almacen) => setSelectedAlmacen(almacen);
  const handleCerrarModal = () => setSelectedAlmacen(null);

  const handleEditar = (almacen) => setEditandoAlmacen(almacen);
  const handleCerrarEdicion = () => setEditandoAlmacen(null);
  const handleSuccessEdicion = () => {
    fetchAlmacenes();
  };

  const handleAgregarAlmacen = () => setAgregandoAlmacen(true);
  const handleCerrarAgregar = () => setAgregandoAlmacen(false);
  const handleSuccessAgregar = () => {
    fetchAlmacenes();
    handleCerrarAgregar();
  };

  const handleVerInventario = (almacen) => setViendoInventario(almacen);
  const handleVolverDeInventario = () => setViendoInventario(null);

  const handleVerMovimientos = (almacen) => setViendoMovimientos(almacen);
  const handleVolverDeMovimientos = () => setViendoMovimientos(null);

  const handleVerMermas = (almacen) => setViendoMermas(almacen);
  const handleVolverDeMermas = () => setViendoMermas(null);

  // Handlers para contenedores
  const handleEditarContenedor = (contenedor) => setEditandoContenedor(contenedor);
  const handleAgregarContenedor = () => setAgregandoContenedor(true);
  const handleVerCostos = (contenedor) => setViendoCostos(contenedor);
  const handleVerDetalles = (contenedor) => setViendoDetalles(contenedor);

  const handleCalcularGanancias = (contenedor, callback) => {
    console.log("🧮 Abriendo modal de ganancias para:", contenedor.codigo);
    setCalculandoGanancias(contenedor);
    setGananciasCallback(() => callback);
  };

  const handleCerrarEditContenedor = () => setEditandoContenedor(null);
  const handleCerrarAgregarContenedor = () => setAgregandoContenedor(false);
  const handleCerrarCostos = () => setViendoCostos(null);
  const handleVolverDeDetalles = () => setViendoDetalles(null);

  const handleCerrarGanancias = () => {
    setCalculandoGanancias(null);
    setGananciasCallback(null);
  };

  const handleGananciasCalculadas = (datos) => {
    console.log("✅ Ganancias calculadas:", datos);
    if (gananciasCallback) {
      gananciasCallback(datos);
    }
    handleCerrarGanancias();
  };

  const handleCostosActualizados = () => {
    setRefreshContenedores(prev => prev + 1);
  };

  const handleSuccessEditContenedor = () => {
    handleCerrarEditContenedor();
    setRefreshContenedores(prev => prev + 1);
  };

  const handleSuccessAgregarContenedor = () => {
    handleCerrarAgregarContenedor();
    setRefreshContenedores(prev => prev + 1);
  };

  if (!user) return <LoginForm />;

  return (
    <div className="app-container">
      <Sidebar
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        logout={logout}
      />

      <main className="main-content">
        {activeMenu === "dashboard" && (
          <h1>Bienvenido, {user.nombre}!</h1>
        )}

        {activeMenu === "almacenes" && !viendoInventario && !viendoMovimientos && !viendoMermas && (
          <>
            <div className="page-header">
              <h2>Almacenes</h2>
              {user?.rol?.toLowerCase() === "admin" && (
                <button className="btn-primary" onClick={handleAgregarAlmacen}>
                  + Agregar Almacén
                </button>
              )}
            </div>

            {loading && <p>Cargando almacenes...</p>}
            {error && <p className="error-text">{error}</p>}

            <AlmacenList
              almacenes={almacenes}
              onVerInfo={handleVerInfo}
              onVerInventario={handleVerInventario}
              onVerMovimientos={handleVerMovimientos}
              onVerMermas={handleVerMermas}
              onEditar={handleEditar}
            />
          </>
        )}

        {activeMenu === "almacenes" && viendoInventario && (
          <InventarioPage
            almacen={viendoInventario}
            onVolver={handleVolverDeInventario}
          />
        )}

        {activeMenu === "almacenes" && viendoMovimientos && (
          <MovimientosPage
            almacen={viendoMovimientos}
            onVolver={handleVolverDeMovimientos}
          />
        )}

        {activeMenu === "almacenes" && viendoMermas && (
          <MermasPage
            almacen={viendoMermas}
            onVolver={handleVolverDeMermas}
          />
        )}

        {activeMenu === "movimientos" && <MovimientosGlobales />}

        {activeMenu === "contenedores" && !viendoDetalles && (
          <>
            <div className="page-header">
              <h2>Contenedores</h2>
              {user?.rol?.toLowerCase() === "admin" && (
                <button className="btn-primary" onClick={handleAgregarContenedor}>
                  + Agregar Contenedor
                </button>
              )}
            </div>

            <ContenedorList
              key={refreshContenedores}
              onEditar={handleEditarContenedor}
              onVerCostos={handleVerCostos}
              onVerDetalles={handleVerDetalles}
              onCalcularGanancias={handleCalcularGanancias}
            />
          </>
        )}

        {activeMenu === "contenedores" && viendoDetalles && (
          <DetallesPage
            contenedor={viendoDetalles}
            onVolver={handleVolverDeDetalles}
          />
        )}

        {activeMenu === "productos" && <ProductoPage />}

        {activeMenu === "ventas" && <VentaPage />}

        {activeMenu === "consignaciones" && <ConsignacionPage />}

        {activeMenu === "productosVendidos" && <ProductosVendidosPage />}

        {activeMenu === "registrosFinancieros" && <RegistroFinancieroPage />}

        {activeMenu === "cierresDiarios" && <CierreDiarioPage />}

        {activeMenu === "tasasCambiarias" && <TasaCambiariaPage />}

        {activeMenu === "usuarios" && <UsuarioPage />}

        {activeMenu === "otrasOpciones" && <p>Otras opciones...</p>}
      </main>

      {selectedAlmacen && (
        <AlmacenInfoModal
          almacen={selectedAlmacen}
          onClose={handleCerrarModal}
        />
      )}

      {editandoAlmacen && (
        <AlmacenEditModal
          almacen={editandoAlmacen}
          onClose={handleCerrarEdicion}
          onSuccess={handleSuccessEdicion}
        />
      )}

      {agregandoAlmacen && (
        <AlmacenAddModal
          onClose={handleCerrarAgregar}
          onSuccess={handleSuccessAgregar}
        />
      )}

      {editandoContenedor && (
        <ContenedorEditModal
          contenedor={editandoContenedor}
          onClose={handleCerrarEditContenedor}
          onSuccess={handleSuccessEditContenedor}
        />
      )}

      {agregandoContenedor && (
        <ContenedorAddModal
          onClose={handleCerrarAgregarContenedor}
          onSuccess={handleSuccessAgregarContenedor}
        />
      )}

      {viendoCostos && (
        <CostosModal
          contenedor={viendoCostos}
          onClose={handleCerrarCostos}
          onCostosActualizados={handleCostosActualizados}
        />
      )}

      {calculandoGanancias && (
        <GananciasModal
          contenedor={calculandoGanancias}
          onClose={handleCerrarGanancias}
          onGananciasCalculadas={handleGananciasCalculadas}
        />
      )}
    </div>
  );
}