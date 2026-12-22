// src/config.js
// let config = null;
// console.log("Config module loaded");
// export const loadConfig = async () => {
//   const res = await fetch("/config.json");
//   console.log("Config loaded:", res);
//   config = await res.json();
//   return config;
// };

// export const getConfig = () => config;


// let config = null;
// let isLoaded = false;

// export const loadConfig = async () => {
//   const res = await fetch("/config.json");
//   config = await res.json();
//   isLoaded = true;
//   return config;
// };

// export const getConfig = () => config;

// export const isConfigReady = () => isLoaded;

let config = null;
let isReady = false;

export const loadConfig = async () => {
  const res = await fetch("/config.json");
  config = await res.json();
  isReady = true;
  return config;
};

export const getConfig = () => config;
export const isConfigReady = () => isReady;