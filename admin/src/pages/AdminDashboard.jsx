import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  Search,
  Bell,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useEffect } from "react";

export default function AdminDashboard() {
  const [totalOrder, setTotalOrder] = useState(0);
  const [orders,setOrder] = useState([]);
  const [totalProducts,setTotalProducts] = useState(0)
  const [loading, setLoading] = useState(true);
  const [customers,setCustomers] = useState([])

  const navigate = useNavigate();

    const fetchTotalOrders = async () => {
      try {
        const response = await api.get("/admin/allorders");
        const total = response.data.count;
        setTotalOrder(total);
      } catch (error) {
        console.error("Failed to fetch total orders:", error);
      } finally {
        setLoading(false);
      }
    };

    
    
  const FetchtotalAmount= async()=>{

     try {
      const response = await api.get("/admin/allorders")
       const orders = response.data.orders
       console.log(orders)
       setOrder(orders)
       
     } catch (error) {

      console.error("failed to fetch orders",errr)
      
     }

     finally{

      setLoading(false)
     }

    }

    const totalAmount = orders.reduce((a,b)=>{
     
      let total = a + b.totalAmount
      return total


    },0)

    
    
    const handleLogout = () => {
      localStorage.removeItem("token");
  navigate("/login");
};


const fetchTotalProducts = async()=>{

  try {
    
    const response = await api.get("/products");
    if(response.data.success){
      setTotalProducts(response.data.count)

    }
    
  } catch (error) {
    console.error("error fetching data",error)
  }
  
  finally{
    
    setLoading(false)
  }
  
}


const getTotalCustomers = async()=>{

  try {
    
    const response = await api.get("/admin/all-users");
   
    if(response.data){
     setCustomers(response.data)
    }

  } 
  catch (error) {
    console.error("error fetching users",error)
    
  }

  finally{

    setLoading(false)
  }


}



useEffect(() => {
  fetchTotalOrders();
  FetchtotalAmount();
  fetchTotalProducts();
  getTotalCustomers();
}, []);

return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          NEXORA<span>.</span>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          <a className="sidebar-link active" href="/dashboard">
            <LayoutDashboard size={19} />
            Dashboard
          </a>

          <a className="sidebar-link" href="/products">
            <Package size={19} />
            Products
          </a>

          <a className="sidebar-link" href="/orders">
            <ShoppingBag size={19} />
            Orders
          </a>

          <a className="sidebar-link" href="/customers">
            <Users size={19} />
            Customers
          </a>
        </nav>

        <div className="sidebar-bottom">
          <a className="sidebar-link" href="/settings">
            <Settings size={19} />
            Settings
          </a>

          <button className="sidebar-link logout-button" onClick={handleLogout}>
            <LogOut size={19} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back. Here's what's happening with your store.</p>
          </div>

          <div className="header-actions">
            <button className="icon-button" aria-label="Search">
              <Search size={19} />
            </button>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>

            <div className="admin-avatar">A</div>
          </div>
        </header>

        <section className="dashboard-content">
          <div className="overview-heading">
            <div>
              <h2>Store Overview</h2>
              <p>Your store performance at a glance.</p>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">Total Revenue</span>
             {loading? <h3>Loading ...</h3> : <h3>{totalAmount}</h3>}
              <span className="stat-note">
                <TrendingUp size={15} /> Awaiting live data
              </span>
            </div>

            <div className="stat-card">
             <span className="stat-label">Total Orders</span>
              {loading? <h3>Loading...</h3> : <h3>{totalOrder}</h3> }
              <span className="stat-note">Orders placed</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Total Products</span>
              {loading? <h3>Loading...</h3>: <h3>{totalProducts} </h3>}
              <span className="stat-note">Seeded products</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">Total Customers</span>
               {loading? <h3>Loading...</h3>: <h3>{customers.length}</h3>}
              <span className="stat-note">Registered customers</span>
            </div>
          </div>

          <div className="dashboard-panel">
            <h2>Welcome to Nexora Admin</h2>
            <p>
              Manage your products, monitor orders and keep your store running
              smoothly from one place.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
