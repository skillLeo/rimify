/**
 * The vehicle selector's search rule (the client's list „Storefront 2.1“, #15, D-531), for the cars of a model the page
 * already holds. The server applies the same rule to the whole list (`App\Services\Storefront\VehicleSearch`):
 *
 *   - a car is searched by Hersteller, Modell, Form, Typ, Name, HSN and TSN — lower case, without spaces;
 *   - the whole query is tried first, its spaces taken out („E 36“ → `e36`);
 *   - only where that finds nothing does every word count on its own („3er e36“, „316i e36“).
 */

/** What one car is searched by. */
export interface SearchableCar {
    variant: string
    typeDesignation: string | null
    hsn: string
    tsn: string
    form?: string | null
    bodyForm?: string | null
}

/** The query's words: lower case, split at any space. */
export function searchWords(query: string): string[] {
    return query.toLowerCase().split(/\s+/u).filter((word) => word !== '')
}

/** Nothing is searched for below two characters: one letter matches half the list. */
export function isSearch(query: string): boolean {
    return searchWords(query).join('').length >= 2
}

const squeeze = (value: string): string => value.toLowerCase().replace(/\s+/gu, '')

/** The fields, a bar between two, so a match across a border needs the words on their own (as on the server). */
export function haystack(car: SearchableCar, make: string, model: string): string {
    const form = car.form ?? car.bodyForm ?? null
    const keys = car.hsn !== '' && car.tsn !== '' ? [`${car.hsn}${car.tsn}`, `${car.hsn}/${car.tsn}`] : []

    return [make, model, form, car.typeDesignation, car.variant, car.hsn, car.tsn, ...keys]
        .filter((field): field is string => typeof field === 'string' && field !== '')
        .map(squeeze)
        .join('|')
}

/**
 * The cars that match. The whole query first; every word on its own only where the whole finds none of the cars given.
 */
export function searchCars<T extends SearchableCar>(cars: T[], query: string, make: string, model: string): T[] {
    const words = searchWords(query)

    if (words.join('').length < 2) {
        return cars
    }

    const hay = new Map(cars.map((car) => [car, haystack(car, make, model)]))
    const whole = cars.filter((car) => hay.get(car)!.includes(words.join('')))

    if (whole.length > 0 || words.length === 1) {
        return whole
    }

    return cars.filter((car) => words.every((word) => hay.get(car)!.includes(word)))
}

/** A make or a model whose name holds the query, read the same way: case and spaces ignored. */
export function nameMatches(name: string, query: string): boolean {
    const words = searchWords(query)

    return words.length === 0 || squeeze(name).includes(words.join('')) || words.every((word) => squeeze(name).includes(word))
}
