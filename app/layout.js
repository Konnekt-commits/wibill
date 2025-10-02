'use client'
import {Providers} from "@/app/provider.js";

// export const metadata = { title: 'WiBill · Frontend', description: 'Facturation simple — UI' };
import '../styles/globals.css';
import {Toaster} from "react-hot-toast";
export default function RootLayout({ children }){
  return (
    <html lang="fr"><body>
      <div className="app">
        <aside className="sidebar">
          <div className="brand"><div className="badge">WB</div><div className="org"><b>RG WEB CONSULTING</b><small>ID: MCYDUQ9R</small></div></div>
          <a className="item" href="#">← Retour</a>
          <nav className="nav">
            <div className="group">Navigation</div>
            <a className="item" href="/">🏠 Accueil</a>
            <a className="item active" href="/invoices/new">📄 Factures</a>
            <a className="item" href="#">🧾 Avoirs</a>
            <a className="item" href="#">🔁 Récurrentes</a>
            <a className="item" href="#">📝 Devis</a>
            <a className="item" href="#">📦 Bons de livraison</a>
            <a className="item" href="#">👥 Clients</a>
            <a className="item" href="#">📚 Articles</a>
          </nav>
          <div className="nav">
            <a className="item" href="#">📤 Exporter les données</a>
            <a className="item" href="#">⚙️ Paramètres</a>
            <a className="item" href="#">❓ Aide</a>
            <a className="item" href="#">🚪 Logout</a>
          </div>
        </aside>
        <Providers>
          <div className="main">{children}</div>
          <Toaster
              position={'top-center'}
              reverseOrder={false}
              toastOptions={{ duration: 5000 }}
          />
        </Providers>
      </div>
    </body>
    </html>
  );
}
