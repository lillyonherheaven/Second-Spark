export function SparkMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">
      <path d="M3 32Q7 20 10.8 11.2C12.8 7 16 8 14.6 12.4Q10.2 25 6.8 33.5C5.7 36.3 2.1 35.1 3 32Z" />
      <path d="M11 32.6C14.8 22 20 8.1 22.2 4.5C24 1.5 27 3 26 6Q20.4 23.8 15.5 34.4C14.1 37.2 9.6 36.1 11 32.6Z" />
      <path d="M20.6 32C24.4 26 30 17.8 33.4 14.6C36 12.2 38.3 14 36.8 16.8Q30 27.3 23.8 34.4C22 36.5 19 34.6 20.6 32Z" />
    </svg>
  );
}
