import { UserResponse } from '@core/responses/user.response';
import { RoleEnum } from '@core/enums/role.enum';

// what a "user card" needs: already computed, ready to display
export interface UserCard {
    id: number;
    name: string;
    initials: string; // 'Bob Martin' → 'BM'
    age: number;
    isAdult: boolean;
    height: string; // 195 → '1.95 m'
    isAdmin: boolean;
}

// response → view model. Pure function: same input → same output (easy to test)
export function UserCardMapper(user: UserResponse, today: Date = new Date()): UserCard {
    const age = ageOn(user.birthdate, today);
    return {
        id: user.id,
        name: user.name,
        initials: user.name
            .split(' ')
            .filter(Boolean)
            .map((part) => part[0].toUpperCase())
            .slice(0, 2)
            .join(''),
        age,
        isAdult: age >= 18,
        height: `${(user.height / 100).toFixed(2)} m`,
        isAdmin: user.role === RoleEnum.ADMIN,
    };
}

// '2000-09-22' → full years on `today`
function ageOn(birthdate: string, today: Date): number {
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const birthdayPassed =
        today.getMonth() > birth.getMonth() ||
        (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
    if (!birthdayPassed) age--;
    return age;
}
