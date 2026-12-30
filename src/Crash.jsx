import { Component } from 'react';

// Shown instead of a blank page when something unexpected breaks. React only offers this as a class.
export default class Crash extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="home">
        <div className="start" role="alert">
          <h1>Something went wrong</h1>
          <p>Your reviews and progress are still saved in this browser. Reload the page to carry on. If it happens again, go to the first page.</p>
          <div className="actions">
            <button className="primary" onClick={() => location.reload()}>Reload</button>
            <button onClick={() => { location.hash = '#/'; location.reload(); }}>Go to the first page</button>
          </div>
        </div>
      </main>
    );
  }
}
