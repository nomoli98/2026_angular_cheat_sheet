import { UserMapper } from './user.mapper';
import { UserCardMapper } from './user-card.mapper';
import { UserEntity } from '@core/entities/user.entity';
import { GenderEnum } from '@core/enums/gender.enum';
import { SubscriptionEnum } from '@core/enums/subscription.enum';
import { RoleEnum } from '@core/enums/role.enum';

// mappers are pure functions: no TestBed, just input → output
const ENTITY: UserEntity = {
    id: 1,
    name: 'Bob Martin',
    email: 'bob@email.bob',
    password: 'BobIsTheBest99#',
    birthdate: '2000-09-22',
    height: 195,
    gender: GenderEnum.MALE,
    subscription: SubscriptionEnum.PREMIUM,
    agreeToTerms: true,
    role: RoleEnum.ADMIN,
};

describe('UserMapper', () => {
    it('never copies the password', () => {
        const response = UserMapper(ENTITY);
        expect('password' in response).toBe(false);
        expect('agreeToTerms' in response).toBe(false);
    });

    it('keeps the public fields', () => {
        expect(UserMapper(ENTITY)).toEqual({
            id: 1,
            name: 'Bob Martin',
            email: 'bob@email.bob',
            birthdate: '2000-09-22',
            height: 195,
            gender: GenderEnum.MALE,
            subscription: SubscriptionEnum.PREMIUM,
            role: RoleEnum.ADMIN,
        });
    });
});

describe('UserCardMapper', () => {
    const user = UserMapper(ENTITY);

    it('computes initials, height and role', () => {
        const card = UserCardMapper(user, new Date('2026-01-01'));
        expect(card.initials).toBe('BM');
        expect(card.height).toBe('1.95 m');
        expect(card.isAdmin).toBe(true);
    });

    it('counts the age from the birthday', () => {
        // the day before / the day of the 26th birthday
        expect(UserCardMapper(user, new Date(2026, 8, 21)).age).toBe(25);
        expect(UserCardMapper(user, new Date(2026, 8, 22)).age).toBe(26);
    });
});
