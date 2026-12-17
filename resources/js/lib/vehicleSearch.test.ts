import { describe, expect, it } from 'vitest'
import { haystack, isSearch, nameMatches, searchCars, searchWords } from './vehicleSearch'

/* Made-up key numbers: they name no real car. The same cars the server's test searches (VehicleSearchTest). */
const car = (variant: string, typeDesignation: string | null, tsn: string, form = 'Limousine') => ({ variant, typeDesignation, hsn: '9901', tsn, form })

const threes = [
    car('316i', '3/C (E36)', 'A01', 'Coupé'),
    car('318is', '3/C (E36)', 'A02', 'Coupé'),
    car('316i', '3/B (E36)', 'A03'),
    car('316i', '3/L (E46)', 'A04'),
]

const names = (found: { variant: string; typeDesignation: string | null }[]) => found.map((c) => `${c.variant} ${c.typeDesignation}`)

describe('the selector’s search inside a model (D-531)', () => {
    it('finds „E36“ in the Typ, never the E46', () => {
        expect(names(searchCars(threes, 'e36', 'BMW', '3er Reihe'))).toEqual(['316i 3/C (E36)', '318is 3/C (E36)', '316i 3/B (E36)'])
    })

    it('ignores case and spaces', () => {
        for (const query of ['E 36', 'E36', ' e36 ']) {
            expect(searchCars(threes, query, 'BMW', '3er Reihe')).toEqual(searchCars(threes, 'e36', 'BMW', '3er Reihe'))
        }
    })

    it('takes every word on its own only where the whole query finds nothing', () => {
        expect(names(searchCars(threes, '3er e36', 'BMW', '3er Reihe'))).toHaveLength(3)
        expect(names(searchCars(threes, '316i e36', 'BMW', '3er Reihe'))).toEqual(['316i 3/C (E36)', '316i 3/B (E36)'])
        expect(names(searchCars(threes, 'coupé 316', 'BMW', '3er Reihe'))).toEqual(['316i 3/C (E36)'])
    })

    it('finds a car by its key numbers, as they are read off the papers', () => {
        for (const query of ['9901 a04', '9901A04', '9901/A04']) {
            expect(names(searchCars(threes, query, 'BMW', '3er Reihe'))).toEqual(['316i 3/L (E46)'])
        }
    })

    it('searches nothing below two characters', () => {
        expect(searchCars(threes, 'e', 'BMW', '3er Reihe')).toBe(threes)
        expect(isSearch(' e ')).toBe(false)
        expect(isSearch('e3')).toBe(true)
    })

    it('reads the fields lower case, without spaces, a bar between two', () => {
        expect(haystack(threes[0]!, 'BMW', '3er Reihe')).toBe('bmw|3erreihe|coupé|3/c(e36)|316i|9901|a01|9901a01|9901/a01')
        expect(haystack({ variant: 'Golf 1.4', typeDesignation: null, hsn: '', tsn: '', form: null }, 'Volkswagen', 'Golf')).toBe('volkswagen|golf|golf1.4')
        expect(searchWords('  3er   E36 ')).toEqual(['3er', 'e36'])
    })

    it('reads a make or a model the same way', () => {
        expect(nameMatches('3er Reihe', '3er')).toBe(true)
        expect(nameMatches('3er Reihe', '3ER reihe')).toBe(true)
        expect(nameMatches('Mercedes-Benz', 'benz')).toBe(true)
        expect(nameMatches('BMW', 'e36')).toBe(false)
        expect(nameMatches('BMW', '')).toBe(true)
    })
})
