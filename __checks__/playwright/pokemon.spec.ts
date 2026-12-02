import { test, expect } from "@playwright/test"

const baseUrl = "https://pokeapi.co/api/v2/"

type Pokemon = {
    name: string,
    url: string
}
test("get favorite pokemon and verify type", async ({ request }) => {
  let favoritePokemon: Pokemon | undefined;
  let pokemonFormURL = '';

  await test.step("get favorite pokemon", async () => {

    const response = await request.get(`${baseUrl}pokemon?limit=50&offset=0`)
    await expect(response).toBeOK()

    const data: { results: Pokemon[] } = await response.json()
    favoritePokemon = data.results.find((pokemon) => pokemon.name === "pikachu");
  })

  await test.step("get pokemon form", async () => {
    if (!favoritePokemon) {
        throw new Error('pikachu not found in this batch of pokemon')
    }
    const response = await request.get(`${favoritePokemon.url}`)
    await expect(response).toBeOK()

    const pokemonForm = await response.json()
    pokemonFormURL = pokemonForm.forms[0].url
  })

  await test.step("verify pokemon type", async () => {
    const response = await request.get(`${pokemonFormURL}`)
    await expect(response).toBeOK()

    const pokemonForm = await response.json()
    const pokemonType = pokemonForm.types[0].type.name
    expect(pokemonType).toBe('electric')
  })
})