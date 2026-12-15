import { getSpriteSrc } from "../render/sprites.js";
import { themeName, christmas } from "../theme.js";

export function createIntro() {
  const dialog = document.createElement("dialog");
  dialog.className = "modal intro-modal";
  dialog.setAttribute("data-theme", themeName());
  dialog.setAttribute("aria-label", "Welcome to Goat Herd Idler");

  const goatherdSrc = getSpriteSrc("herder");
  dialog.innerHTML = `
    <div class="modal-box intro-box">
      ${goatherdSrc ? `<img class="intro-goatherd" src="${goatherdSrc}" alt="Your goatherd" />` : ""}
      <h3 class="intro-title">Meet your goatherd</h3>
      <p class="intro-text">
        Once, your goatherd was a technologist &mdash; years of on-call
        rotations, Friday deployments, and meetings about meetings. Then one
        3am incident, finally and completely, had enough of the industry. They
        quit to herd goats on a hill and seek zen. Their duties are simple now:
        stand outside, sip tea, and radiate an aura of unbothered
        professionalism. The goats handle the economics.
      </p>
      <p class="intro-text">
        Across the valley, the city produces a relentless stream of bad news.
        Every headline earns the herd coins and distills a little Zen into
        their tea. Gather enough Zen and your goatherd will meditate, elevate,
        and one day ascend. Where to? Nobody knows. The goatherd knows.
      </p>
      <p class="intro-fineprint">
        There is no win condition. There is only the herd, the hill, and the
        gentle hum of accumulation.
      </p>
      ${
        christmas
          ? `<p class="intro-fineprint">
        It is briefly Christmas on the hill. The goats are unimpressed.
      </p>`
          : ""
      }
      <div class="modal-action">
        <form method="dialog">
          <button class="btn btn-primary" type="submit">Start herding</button>
        </form>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);

  return {
    show() {
      if (!dialog.open) dialog.showModal();
    }
  };
}