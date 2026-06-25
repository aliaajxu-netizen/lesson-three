/*
  Source-faithful registry for Unit One / Lesson 3.
  Every student-facing English sentence, option, answer and source image is taken from the uploaded 7-page source.
  Arabic translations are intentionally not rendered in the student activity view.
*/
(function () {
  "use strict";

  const activities = [
    {
      id: "activity-a-page-1",
      sourcePage: "1",
      sourceExerciseLabel: "تمرين A كتاب النشاط",
      sourceBookPage: "8",
      sourceInstruction: "Read the blog post on page 8 of the Student’s Book and answer the questions.",
      type: "written",
      items: [
        {
          number: 1,
          prompt: "What was Ammar’s life like when he was 16? Why?",
          inputs: [{ id: "a-1", answer: "It was great because he was finally part of the school basketball team and had lots of friends.", width: 42 }]
        },
        {
          number: 2,
          prompt: "How did Ammar hurt himself?",
          inputs: [{ id: "a-2", answer: "He jumped off a bridge and hit the bottom as the river wasn’t deep enough.", width: 42 }]
        },
        {
          number: 3,
          prompt: "How did Ammar feel about his progress in therapy? Why?",
          inputs: [{ id: "a-3", answer: "He was upset because he wasn’t making enough progress.", width: 36 }]
        },
        {
          number: 4,
          prompt: "What technology did the doctors want to try with Ammar?",
          inputs: [{ id: "a-4", answer: "Exoskeleton.", width: 18 }]
        },
        {
          number: 5,
          prompt: "Why did Ammar feel more motivated to continue his treatment?",
          inputs: [{ id: "a-5", answer: "Because he was making great progress.", width: 30 }]
        },
        {
          number: 6,
          prompt: "What do Ammar’s doctors think will happen in the future?",
          inputs: [{ id: "a-6", answer: "Exoskeletons will replace wheelchairs completely.", width: 38 }]
        }
      ]
    },
    {
      id: "activity-b-pages-2-3",
      sourcePage: "2–3",
      sourceExerciseLabel: "تمرين B كتاب النشاط",
      sourceBookPage: "8",
      sourceInstruction: "Read the blog post again and choose the correct option to complete each sentence.",
      type: "choices",
      sourceImage: "./assets/images/exoskeleton-source.png",
      items: [
        {
          number: 1,
          prompt: "Ammar decided to jump off the bridge because",
          options: [
            { id: "a", text: "it didn’t look very high looking down from above." },
            { id: "b", text: "he didn’t want to feel embarrassed in front of his friends." },
            { id: "c", text: "he was a good swimmer and wasn’t scared of high places." }
          ],
          inputs: [{ id: "b-1", answer: "b" }]
        },
        {
          number: 2,
          prompt: "Ammar hurt his back because",
          options: [
            { id: "a", text: "he fell into the water in a bad position." },
            { id: "b", text: "he hit the side of the bridge when he fell." },
            { id: "c", text: "he hit the bottom of the river when he dived." }
          ],
          inputs: [{ id: "b-2", answer: "c" }]
        },
        {
          number: 3,
          prompt: "On the day he woke up in hospital, Ammar",
          options: [
            { id: "a", text: "was told he would wear an exoskeleton" },
            { id: "b", text: "knew he would never be able to walk again." },
            { id: "c", text: "realized how one choice could change the rest of his life." }
          ],
          inputs: [{ id: "b-3", answer: "c" }]
        },
        {
          number: 4,
          prompt: "The thing Ammar most wanted to do was",
          options: [
            { id: "a", text: "play basketball again." },
            { id: "b", text: "hang out with his friends again." },
            { id: "c", text: "go back to school" }
          ],
          inputs: [{ id: "b-4", answer: "a" }]
        },
        {
          number: 5,
          prompt: "On the day Ammar tried the exoskeleton, he was able to",
          options: [
            { id: "a", text: "only stand up." },
            { id: "b", text: "stand up and walk." },
            { id: "c", text: "play basketball." }
          ],
          inputs: [{ id: "b-5", answer: "b" }]
        }
      ]
    },
    {
      id: "activity-d-page-4",
      sourcePage: "4",
      sourceExerciseLabel: "تمرين D كتاب النشاط",
      sourceBookPage: "9",
      sourceInstruction: "Underline the correct word.",
      type: "inline-choices",
      items: [
        {
          number: 1,
          before: "She is not very ",
          after: " in fashion. She prefers books and music.",
          options: ["interested", "interesting"],
          inputs: [{ id: "d-1", answer: "interested" }]
        },
        {
          number: 2,
          before: "I saw a very ",
          after: " film on TV last night.",
          options: ["excited", "exciting"],
          inputs: [{ id: "d-2", answer: "exciting" }]
        },
        {
          number: 3,
          before: "This book is very ",
          after: ". I fall asleep whenever I try to read it.",
          options: ["bored", "boring"],
          inputs: [{ id: "d-3", answer: "boring" }]
        },
        {
          number: 4,
          before: "We were very ",
          after: " when our car broke down in the desert.",
          options: ["frightened", "frightening"],
          inputs: [{ id: "d-4", answer: "frightened" }]
        },
        {
          number: 5,
          before: "He’s a very ",
          after: " person. He has lots of great stories to tell.",
          options: ["interested", "interesting"],
          inputs: [{ id: "d-5", answer: "interesting" }]
        }
      ]
    },
    {
      id: "ministerial-page-5",
      sourcePage: "5",
      sourceExerciseLabel: "وزاريات",
      sourceInstruction: "",
      type: "inline-choices",
      items: [
        {
          number: 1,
          before: "It was the most ",
          after: " day of my life.",
          options: ["frightened", "frightening"],
          inputs: [{ id: "m5-1", answer: "frightening" }]
        },
        {
          number: 2,
          before: "He’s a very ",
          after: " person. He has lots of great stories to tell.",
          options: ["interested", "interesting"],
          inputs: [{ id: "m5-2", answer: "interesting" }]
        },
        {
          number: 3,
          before: "What’s the most ",
          after: " thing you have ever done?",
          options: ["excited", "exciting"],
          inputs: [{ id: "m5-3", answer: "exciting" }]
        },
        {
          number: 4,
          before: "My flight was ",
          after: " because it was a twelve-hour flight.",
          options: ["tired", "tiring"],
          inputs: [{ id: "m5-4", answer: "tiring" }]
        },
        {
          number: 5,
          before: "He was very ",
          after: " when he saw the spider.",
          options: ["frightening", "frightened"],
          inputs: [{ id: "m5-5", answer: "frightened" }]
        }
      ]
    },
    {
      id: "activity-f-page-6",
      sourcePage: "6",
      sourceExerciseLabel: "تمرين F كتاب النشاط",
      sourceBookPage: "9",
      sourceInstruction: "Choose the correct word to complete the sentences.",
      type: "inline-choices",
      items: [
        {
          number: 1,
          before: "Maria sings ",
          after: "",
          options: ["beautiful", "beautifully"],
          inputs: [{ id: "f-1", answer: "beautifully" }]
        },
        {
          number: 2,
          before: "This is a very ",
          after: " area of town.",
          options: ["peaceful", "peacefully"],
          inputs: [{ id: "f-2", answer: "peaceful" }]
        },
        {
          number: 3,
          before: "You should always speak ",
          after: " to older people.",
          options: ["respectful", "respectfully"],
          inputs: [{ id: "f-3", answer: "respectfully" }]
        },
        {
          number: 4,
          before: "Be ",
          after: " when you cycle on the road.",
          options: ["careful", "carefully"],
          inputs: [{ id: "f-4", answer: "careful" }]
        },
        {
          number: 5,
          before: "After many tries, we managed to do the experiment ",
          after: "",
          options: ["successful", "successfully"],
          inputs: [{ id: "f-5", answer: "successfully" }]
        }
      ]
    },
    {
      id: "activity-g-page-6",
      sourcePage: "6",
      sourceExerciseLabel: "تمرين G كتاب النشاط",
      sourceBookPage: "23",
      sourceInstruction: "Choose the correct option to complete the sentences.",
      type: "inline-choices",
      items: [
        {
          number: 1,
          before: "My dad wasn’t very ",
          after: " in the film and fell asleep on the sofa.",
          options: ["interested", "interesting"],
          inputs: [{ id: "g-1", answer: "interested" }]
        },
        {
          number: 2,
          before: "Please lift that vase very ",
          after: ". It was my great-grandmother’s.",
          options: ["careful", "carefully"],
          inputs: [{ id: "g-2", answer: "carefully" }]
        },
        {
          number: 3,
          before: "Why is Zaid always interrupting me? He’s so ",
          after: ".",
          options: ["annoyed", "annoying"],
          inputs: [{ id: "g-3", answer: "annoying" }]
        },
        {
          number: 4,
          before: "Hamed is such a ",
          after: " boy. He’s always doing jobs around the house.",
          options: ["helpful", "helpfully"],
          inputs: [{ id: "g-4", answer: "helpful" }]
        },
        {
          number: 5,
          before: "This is a bit ",
          after: ", but, I’m afraid I forgot my books!",
          options: ["embarrassed", "embarrassing"],
          inputs: [{ id: "g-5", answer: "embarrassing" }]
        }
      ]
    },
    {
      id: "ministerial-page-7",
      sourcePage: "7",
      sourceExerciseLabel: "وزاريات",
      sourceInstruction: "",
      type: "inline-choices",
      items: [
        {
          number: 1,
          before: "We hope that we can live ",
          after: " together.",
          options: ["peaceful", "peacefully"],
          inputs: [{ id: "m7-1", answer: "peacefully" }]
        },
        {
          number: 2,
          before: "The film is ",
          after: " directed.",
          options: ["wonderful", "wonderfully"],
          inputs: [{ id: "m7-2", answer: "wonderfully" }]
        },
        {
          number: 3,
          before: "We all dream of living ",
          after: " together.",
          options: ["peaceful", "peacefully"],
          inputs: [{ id: "m7-3", answer: "peacefully" }]
        },
        {
          number: 4,
          before: "The story was ",
          after: " written.",
          options: ["beautifully", "beautiful"],
          inputs: [{ id: "m7-4", answer: "beautifully" }]
        },
        {
          number: 5,
          before: "He drives the car ",
          after: ".",
          options: ["careful", "carefully"],
          inputs: [{ id: "m7-5", answer: "carefully" }]
        },
        {
          number: 6,
          before: "Sara ",
          after: " lifted the box.",
          options: ["carefully", "careful"],
          inputs: [{ id: "m7-6", answer: "carefully" }]
        },
        {
          number: 7,
          before: "The picture was ",
          after: " painted.",
          options: ["beautiful", "beautifully"],
          inputs: [{ id: "m7-7", answer: "beautifully" }]
        },
        {
          number: 8,
          before: "The picture was ",
          after: ".",
          options: ["beautiful", "beautifully"],
          inputs: [{ id: "m7-8", answer: "beautiful" }]
        }
      ]
    }
  ];

  const allComponents = activities.flatMap((activity) => activity.items.flatMap((item) => item.inputs));

  /* Equal raw component weighting. 400 quarter-marks / 39 components:
     first 10 source-order components receive 2.75; the remaining 29 receive 2.50. Total = 100.00. */
  allComponents.forEach((component, index) => {
    component.maxMarks = index < 10 ? 2.75 : 2.50;
  });

  activities.forEach((activity, activityIndex) => {
    activity.sourceOrder = activityIndex + 1;
    activity.components = activity.items.flatMap((item) => item.inputs);
    activity.maxMarks = Number(activity.components.reduce((sum, component) => sum + component.maxMarks, 0).toFixed(2));
  });

  window.SOURCE_ACTIVITIES = activities;
  window.SOURCE_METADATA = {
    platform: "منصة مدرسي",
    unit: "Unit One",
    lesson: "Lesson 3",
    gradeLevel: "السادس الإعدادي",
    totalPages: 7,
    totalActivities: activities.length,
    totalComponents: allComponents.length,
    totalMarks: Number(allComponents.reduce((sum, component) => sum + component.maxMarks, 0).toFixed(2))
  };
}());
