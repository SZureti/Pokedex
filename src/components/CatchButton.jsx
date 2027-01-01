import { useOutletContext } from "react-router";

function CatchButton({ pokemon }) {
  const { has, isFull, toggle } = useOutletContext();
  const caught = has(pokemon.id);

  return (
    <button
      type="button"
      className={`btn catch ${caught ? "caught" : ""}`}
      disabled={!caught && isFull}
      title={!caught && isFull ? "Your team is full. Release someone first." : undefined}
      onClick={() => toggle(pokemon)}
    >
      {caught ? "Release" : "Catch"}
    </button>
  );
}

export default CatchButton;
