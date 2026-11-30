export const states = `AL Alabama
AK Alaska
AZ Arizona
AR Arkansas
CA California
CO Colorado
CT Connecticut
DE Delaware
FL Florida
GA Georgia
HI Hawaii
ID Idaho
IL Illinois
IN Indiana
IA Iowa
KS Kansas
KY Kentucky
LA Louisiana
ME Maine
MD Maryland
MA Massachusetts
MI Michigan
MN Minnesota
MS Mississippi
MO Missouri
MT Montana
NE Nebraska
NV Nevada
NH New Hampshire
NJ New Jersey
NM New Mexico
NY New York
NC North Carolina
ND North Dakota
OH Ohio
OK Oklahoma
OR Oregon
PA Pennsylvania
RI Rhode Island
SC South Carolina
SD South Dakota
TN Tennessee
TX Texas
UT Utah
VT Vermont
VA Virginia
WA Washington
WV West Virginia
WI Wisconsin
WY Wyoming`.split("\n").map(line => ({ code: line.slice(0, 2), name: line.slice(3) }));

export function shuffledStates() {
  const rounds = [...states];
  for (let index = rounds.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [rounds[index], rounds[other]] = [rounds[other], rounds[index]];
  }
  return rounds;
}

export function isCorrect(guess, state) {
  return guess.trim().replace(/\s+/g, " ").toLowerCase() === state.name.toLowerCase();
}

export function flagUrl(state) {
  return `https://flagcdn.com/us-${state.code.toLowerCase()}.svg`;
}
