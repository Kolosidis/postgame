import { Component } from 'react';

// Opens a new issue on GitHub, with the questions worth answering.
export const REPORT = `https://github.com/Kolosidis/postgame/issues/new?body=${encodeURIComponent('What did you do?\n\n\nWhat happened, and what did you expect?\n\n\nWhich device and browser do you use?\n')}`;

// Shown instead of a blank page when something unexpected breaks. React only offers this as a class.
export default class Crash extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  // After an update an open tab may ask for a file that is gone. Reloading gets the new version; once is enough.
  componentDidCatch(error) {
    if (!/import|module script/i.test(error?.message) || Date.now() - history.state?.reloaded < 10000) return;
    history.replaceState({ reloaded: Date.now() }, '');
    location.reload();
  }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="home">
        <div className="start" role="alert">
          <h1>Something went wrong</h1>
          <p>
            Your reviews and progress are still saved in this browser. Reload the page to carry on. If it happens again,
            go to the first page.
          </p>
          <div className="actions">
            <button className="primary" onClick={() => location.reload()}>
              Reload
            </button>
            <button
              onClick={() => {
                location.hash = '#/';
                location.reload();
              }}
            >
              Go to the first page
            </button>
            <a className="button" href={REPORT}>
              Report this problem
            </a>
          </div>
        </div>
      </main>
    );
  }
}
