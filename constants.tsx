import React from 'react';
import { PlayerProfile, DietGoal, DailyDiet } from './types';

export const POSITIONS: PlayerProfile['position'][] = ['투수', '포수', '내야수', '외야수'];
export const DIET_GOALS: DietGoal['primaryGoal'][] = ['체중 증가', '근력 향상', '체지방 감소', '유지'];

export const initialProfile: PlayerProfile = {
    name: '홍길동',
    dateOfBirth: '2000-01-01',
    startDate: new Date().toISOString().split('T')[0],
    height: '185',
    weight: '90',
    muscleMass: '40',
    bodyFatPercentage: '15',
    position: '외야수',
    allergies: '없음',
    preferences: '닭가슴살, 고구마, 브로콜리, 현미',
    dislikes: '매운 음식, 올리브'
};

export const initialGoal: DietGoal = {
    primaryGoal: '근력 향상'
};

export const DEFAULT_MEAL_NAMES = ['식사1', '간식1', '식사2', '간식2', '식사3', '간식3'] as const;

const createEmptyMeal = (name: string) => ({
    name,
    time: '',
    menu: [],
    calories: 0,
    macros: { protein: 0, carbs: 0, fat: 0 },
});

export const initialDietPlan: DailyDiet = {
    totalCalories: 0,
    totalMacros: { protein: 0, carbs: 0, fat: 0 },
    meals: DEFAULT_MEAL_NAMES.map(name => createEmptyMeal(name)),
};

export const normalizeDietMeals = (diet?: DailyDiet | null): DailyDiet => {
    if (!diet || !Array.isArray(diet.meals)) {
        return {
            totalCalories: diet?.totalCalories || 0,
            totalMacros: diet?.totalMacros || { protein: 0, carbs: 0, fat: 0 },
            meals: DEFAULT_MEAL_NAMES.map(name => createEmptyMeal(name)),
        };
    }

    const legacyNameMap: Record<string, string> = {
        '아침': '식사1',
        '점심': '식사2',
        '저녁': '식사3',
    };

    const existingMeals = diet.meals.filter(Boolean).map(meal => ({
        ...meal,
        name: legacyNameMap[meal.name] || meal.name,
        menu: Array.isArray(meal.menu) ? meal.menu : [],
        calories: Number(meal.calories) || 0,
        macros: {
            protein: Number(meal.macros?.protein) || 0,
            carbs: Number(meal.macros?.carbs) || 0,
            fat: Number(meal.macros?.fat) || 0,
        },
    }));

    // Legacy 3-meal format without snacks
    const isLegacyThreeMeals =
        existingMeals.length === 3 &&
        !existingMeals.some(m => m.name?.startsWith('간식'));

    if (isLegacyThreeMeals) {
        return {
            ...diet,
            totalCalories: Number(diet.totalCalories) || 0,
            totalMacros: {
                protein: Number(diet.totalMacros?.protein) || 0,
                carbs: Number(diet.totalMacros?.carbs) || 0,
                fat: Number(diet.totalMacros?.fat) || 0,
            },
            meals: [
                { ...existingMeals[0], name: '식사1' },
                createEmptyMeal('간식1'),
                { ...existingMeals[1], name: '식사2' },
                createEmptyMeal('간식2'),
                { ...existingMeals[2], name: '식사3' },
                createEmptyMeal('간식3'),
            ],
        };
    }

    const normalizedMeals = DEFAULT_MEAL_NAMES.map((targetName, idx) => {
        const matchedByName = existingMeals.find(m => m.name === targetName);
        if (matchedByName) {
            return { ...matchedByName, name: targetName };
        }
        if (existingMeals[idx] && ! DEFAULT_MEAL_NAMES.includes(existingMeals[idx].name as any)) {
            return { ...existingMeals[idx], name: targetName };
        }
        return createEmptyMeal(targetName);
    });

    return {
        ...diet,
        totalCalories: Number(diet.totalCalories) || 0,
        totalMacros: {
            protein: Number(diet.totalMacros?.protein) || 0,
            carbs: Number(diet.totalMacros?.carbs) || 0,
            fat: Number(diet.totalMacros?.fat) || 0,
        },
        meals: normalizedMeals,
    };
};