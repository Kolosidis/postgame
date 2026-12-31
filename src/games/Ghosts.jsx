const Bone = ({ w, h }) => <i className="bone" style={{ width: w, height: h }} />;

// The page of games before they are here, in the same shape, so nothing jumps when they come.
// With `bar` also the row of filters, which is there already once the player is found.
export default function Ghosts({ bar }) {
  return (
    <section className="ghosts">
      <p className="unseen" role="status">
        Loading games…
      </p>
      <div aria-hidden="true">
        {bar && (
          <div className="listhead">
            <div className="actions">
              <Bone w="8.5rem" h="42px" />
              <Bone w="19rem" h="45px" />
              <Bone w="18rem" h="45px" />
            </div>
          </div>
        )}
        <div className="glance">
          <div>
            <Bone w="45%" h="1.6rem" />
            <Bone w="70%" h="30px" />
            <Bone w="35%" h="0.8rem" />
          </div>
          <div className="colours">
            <Bone w="25%" h="1rem" />
            <Bone w="100%" h="0.8rem" />
            <Bone w="100%" h="0.8rem" />
          </div>
        </div>
        <div className="when">
          <Bone w="13rem" h="1.2rem" />
        </div>
        <div className="browse">
          <div className="list">
            <ul className="games">
              {[60, 45, 70, 50, 65, 40, 55, 60, 45].map((w, i) => (
                <li key={i}>
                  <Bone w="3.6rem" h="1.6rem" />
                  <div>
                    <Bone w={`${w}%`} h="0.9rem" />
                    <Bone w={`${w + 20}%`} h="0.75rem" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="preview">
            <div className="square">
              {[...Array(64).keys()].map((n) => (
                <i key={n} />
              ))}
            </div>
            <div className="about">
              <Bone w="3.6rem" h="1.6rem" />
              <Bone w="90%" h="1.4rem" />
              <Bone w="45%" h="0.8rem" />
              <Bone w="65%" h="1rem" />
              <Bone w="80%" h="1rem" />
            </div>
            <div className="actions">
              <Bone w="100%" h="42px" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
