/// <reference types="vite/client" />
/// <reference types="@react-three/fiber" />

declare module '*.glsl?raw' {
  const value: string;
  export default value;
}

declare module '*.glsl' {
  const value: string;
  export default value;
}
