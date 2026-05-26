const INGREDIENTS = {
  bread_bottom: {
    label: "Bottom Bread (Raw)",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="11" width="56" height="15" rx="7" fill="#E2A95E"/><rect x="5" y="12" width="50" height="11" rx="5.5" fill="#F2C57D"/><path d="M10 16c8-3 32-3 40 0" stroke="#CF8E42" stroke-width="1.4" opacity=".6"/><ellipse cx="18" cy="13" rx="5" ry="1.8" fill="#FFE3AF" opacity=".6"/></svg>`,
    color: "#e9b56a",
    h: 22,
    raw: true,
    station: "toaster"
  },
  bread_top: {
    label: "Top Bread (Raw)",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><path d="M5 24v-8c0-8 8-13 25-13s25 5 25 13v8H5z" fill="#DF9F4F"/><path d="M8 23v-6c0-6 7-10 22-10s22 4 22 10v6H8z" fill="#F4C57A"/><ellipse cx="21" cy="10" rx="6" ry="2.5" fill="#FFE2AF" opacity=".72"/></svg>`,
    color: "#e5ab5a",
    h: 24,
    raw: true,
    station: "toaster"
  },
  bacon: {
    label: "Bacon (Raw)",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><path d="M6 9c6 5 12-5 18 0s12-5 18 0 12-5 18 0" stroke="#8B2E2E" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M6 12c6 5 12-5 18 0s12-5 18 0 12-5 18 0" stroke="#D85F64" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M6 18c6 5 12-5 18 0s12-5 18 0 12-5 18 0" stroke="#A93A3A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M6 20c6 5 12-5 18 0s12-5 18 0 12-5 18 0" stroke="#F08D97" stroke-width="2.8" fill="none" stroke-linecap="round"/></svg>`,
    color: "#c25749",
    h: 18,
    raw: true,
    station: "pan"
  },
  lettuce: {
    label: "Lettuce",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><path d="M4 20c4-10 9 1 13-7 4 8 9-4 13 3 4-8 9 5 13-2 4 8 10-1 13 6v6H4v-6z" fill="#45B95F"/><path d="M6 21c4-8 8 1 12-5 4 7 8-4 12 2 4-6 8 4 12-1 4 6 8-1 10 4" stroke="#7DE08B" stroke-width="2" fill="none"/></svg>`,
    color: "#45b95f",
    h: 18,
    raw: false,
    station: null
  },
  tomato: {
    label: "Tomato",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><circle cx="30" cy="15" r="11" fill="#D93D3D"/><circle cx="30" cy="15" r="8" fill="#EE5C5C"/><circle cx="30" cy="15" r="2.4" fill="#F8E6B0"/><ellipse cx="24" cy="13" rx="1.6" ry="1" fill="#F8E6B0"/><ellipse cx="36" cy="13" rx="1.6" ry="1" fill="#F8E6B0"/><ellipse cx="24" cy="18" rx="1.6" ry="1" fill="#F8E6B0"/><ellipse cx="36" cy="18" rx="1.6" ry="1" fill="#F8E6B0"/></svg>`,
    color: "#d93d3d",
    h: 18,
    raw: false,
    station: null
  },
  cheese: {
    label: "Cheese",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><path d="M7 10h46v11c0 2-2 4-4 4H11c-2 0-4-2-4-4V10z" fill="#F7C93D"/><path d="M7 12h46" stroke="#FFD86E" stroke-width="2"/><circle cx="20" cy="17" r="2" fill="#E6AE2D"/><circle cx="34" cy="20" r="2.5" fill="#E6AE2D"/><circle cx="44" cy="16" r="1.7" fill="#E6AE2D"/></svg>`,
    color: "#f7c93d",
    h: 16,
    raw: false,
    station: null
  },
  ham: {
    label: "Ham (Raw)",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><ellipse cx="30" cy="16" rx="22" ry="8" fill="#ECA4AF"/><ellipse cx="30" cy="16" rx="18" ry="6" fill="#F4BBC3"/><path d="M17 14c4 3 8-2 12 1s8-2 12 1" stroke="#FDE0E4" stroke-width="1.8" fill="none" opacity=".8"/></svg>`,
    color: "#eca4af",
    h: 18,
    raw: true,
    station: "pan"
  },
  onion: {
    label: "Onion",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><circle cx="30" cy="15" r="10" fill="#DAB6F2"/><circle cx="30" cy="15" r="7" fill="#F2E7FA"/><circle cx="30" cy="15" r="4" fill="none" stroke="#BE8FE3" stroke-width="1.5"/><circle cx="30" cy="15" r="1.8" fill="#DAB6F2"/></svg>`,
    color: "#be8fe3",
    h: 16,
    raw: false,
    station: null
  },
  cucumber: {
    label: "Cucumber",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><circle cx="30" cy="15" r="10" fill="#71BF79"/><circle cx="30" cy="15" r="7.5" fill="#BFE8B8"/><circle cx="30" cy="15" r="2" fill="#8CC88A"/><circle cx="25" cy="13" r="1" fill="#9ED19A"/><circle cx="35" cy="13" r="1" fill="#9ED19A"/><circle cx="25" cy="18" r="1" fill="#9ED19A"/><circle cx="35" cy="18" r="1" fill="#9ED19A"/></svg>`,
    color: "#71bf79",
    h: 16,
    raw: false,
    station: null
  },
  mayo: {
    label: "Mayo",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><path d="M8 20c4-6 8 3 12-2s8 4 12-1 8 3 12-1 8 4 8 4v4H8v-4z" fill="#FFF8DC" stroke="#E4D7B8" stroke-width="1.2"/><path d="M10 19c3-3 6 2 9-1s6 3 9-1 6 3 9-1 6 2 8 1" stroke="#F4EACD" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
    color: "#fff8dc",
    h: 14,
    raw: false,
    station: null
  },
  egg: {
    label: "Egg (Raw)",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><ellipse cx="30" cy="15" rx="15" ry="9" fill="#FFFDF8" stroke="#E8E8E8" stroke-width="1.2"/><circle cx="30" cy="15" r="4.5" fill="#F2C230"/><circle cx="31" cy="14" r="1.2" fill="#FFD86A"/></svg>`,
    color: "#fffdf8",
    h: 18,
    raw: true,
    station: "pan"
  },
  avocado: {
    label: "Avocado",
    svg: `<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><ellipse cx="30" cy="15" rx="14" ry="9" fill="#4D9C52"/><ellipse cx="30" cy="15" rx="10" ry="6.5" fill="#BEE07A"/><circle cx="30" cy="16" r="3" fill="#9A6238"/></svg>`,
    color: "#4d9c52",
    h: 17,
    raw: false,
    station: null
  }
};
