import './globals.css';
import ChartBuilder from '../components/ChartBuilder';

export default function Page() {
  return (
    <main>
      <div className="container">
        <h1 style={{ fontSize: 28, margin: 0, marginBottom: 8 }}>Graphique param?trable</h1>
        <p style={{ color: '#475569', marginTop: 0, marginBottom: 20 }}>
          Configurez un graphique interactif puis exportez le code Python correspondant (matplotlib).
        </p>
        <ChartBuilder />
      </div>
    </main>
  );
}
