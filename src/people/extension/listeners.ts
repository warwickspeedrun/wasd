import { sendError, sendSuccess } from '@/common/utils';
import { Category } from '@/types/schemas/people';

import { listenTo } from '../messages';
import { people, peopleBank } from './replicants';

import type NodeCG from 'nodecg/types';

function findCategory(cat: string): Category | undefined {
    return people.value[cat];
}

function sendResult(ack: NodeCG.Acknowledgement | undefined, result: string | undefined) {
    if (typeof result == "string") sendError(ack, result);
    else sendSuccess(ack, "Success");
}


// Bank new person/delete handlers

function newPerson() {
	const id = `person-${Date.now()}-${Math.trunc(Math.random() * 1000000)}`;
	peopleBank.value[id] = { name: "", pronouns: "", socials: [{ id: "initial", "social": "unknown", "name": "" }] }
	return id;
}

listenTo("new", ({ category, index }, ack) => {
    const newID = newPerson();
    people.value.all.people.push(newID);
    if (category && category != "all") {
        const target = findCategory(category);
        if (!target) return sendError(ack, "Cannot find target category");
        if (!index) target.people.push(newID);
        else target.people.splice(index, 0, newID);
    }
    sendSuccess(ack, newID);
});

listenTo("delete", ({ person }, ack) => {
    Object.values(people.value).forEach(g => g.people = g.people.filter(p => p != person));
    delete peopleBank.value[person];
    sendSuccess(ack, "Removed");
})


// Category move handlers

function addPerson(person: string, category: string, index: number) {
    const target = findCategory(category);
    if (!target) return "Target category does not exist";
    if (target.people.includes(person)) return "Person already in list";
    target.people.splice(Math.min(index, target.people.length), 0, person);
}

listenTo("add", ({person, category, index}, ack) => {
    sendResult(ack, addPerson(person, category, index));
});


function removePerson(person: string, category: string) {
    if (category == "all") return "Cannot remove from all";
    const source = findCategory(category);
    if (!source) return "Source category does not exist";
    if (!source.people.includes(person)) return "Source category does not include person";
    source.people = source.people.filter(p => p != person);
}

listenTo("remove", ({person, category}, ack) => {
    sendResult(ack, removePerson(person, category));
});


function movePerson(person: string, sourceCat: string, sourceIndex: number, targetCat: string, targetIndex: number) {
    if (sourceCat == targetCat && sourceIndex == targetIndex) return "Person unmoved";
    if (sourceCat == targetCat) {   // Reorder if start & end is the same
        const category = findCategory(sourceCat);
        if (!category) return "Category does not exist";

        const newList = Array.from(category.people);
        const [r] = newList.splice(sourceIndex, 1);
        newList.splice(targetIndex, 0, r);
        category.people = newList;
    } else {
        const r = addPerson(person, targetCat, targetIndex);
        if (r) return r;
        return removePerson(person, sourceCat);
    }
}

listenTo("move", ({person, sourceCat, sourceIndex, targetCat, targetIndex}, ack) => {
    sendResult(ack, movePerson(person, sourceCat, sourceIndex, targetCat, targetIndex));
})