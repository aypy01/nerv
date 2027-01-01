# CARDIA — Cardiovascular Assessment & Risk Detection Intelligence Application

A full-stack cardiovascular risk prediction application built using **Django, TensorFlow, Python, and JavaScript**.

CARDIA combines a trained neural network with a web-based interface to provide cardiovascular risk assessments using 87% accurate trained model, manage individual and family profiles, and maintain prediction histories.

The objective was not simply to train a machine learning model, but to take it beyond experimentation and integrate it into a usable, end-to-end software application.

---

## Table of Contents

- [Introduction](#introduction)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Distinctiveness and Complexity](#distinctiveness-and-complexity)
- [Development Journey](#development-journey)
  - [Starting with CS50](#starting-with-cs50)
  - [Am I Cooked?](#am-i-cooked)
  - [Exploring TensorFlow and OpenCV](#exploring-tensorflow-and-opencv)
  - [NERV — From Experiments to Deployment](#nerv--from-experiments-to-deployment)
  - [CS50 Web and Full-Stack Development](#cs50-web-and-full-stack-development)
- [Machine Learning Model](#machine-learning-model)
  - [Dataset and Preprocessing](#dataset-and-preprocessing)
  - [Model Architecture and Training](#model-architecture-and-training)
  - [Model Evaluation](#model-evaluation)
  - [Model Deployment](#model-deployment)
- [Application Structure](#application-structure)
- [Installation and Setup](#installation-and-setup)
- [How to Use](#how-to-use)

- [Additional Information](#additional-information)
- [Credits & Acknowledgements](#credits--acknowledgements)
- [Author](#author)

---

## Introduction

CARDIA is a Django-based web application that integrates machine learning inference into a structured cardiovascular assessment workflow.

Unlike a standalone classification notebook, CARDIA connects multiple components:

- User registration and authentication.
- Personal and family member profiles.
- Individual cardiovascular assessments.
- Persistent prediction records.
- Prediction history and member-specific assessment tracking.
- TensorFlow-based model inference.
- A custom web interface for interacting with the application.

Each registered user can maintain profiles for themselves and their family members. Predictions are associated with the selected profile, allowing assessments to be stored and reviewed independently.

The application is designed around the idea that machine learning should be integrated into a usable software product rather than remain isolated in a training environment.

## Features

- **Authentication:** User registration, login and logout.
- **Profile Management:** Create and manage personal and family member profiles.
- **Individual Assessments:** Perform cardiovascular risk assessments for selected profiles.
- **Prediction History:** Store and retrieve previous assessments.
- **Model Integration:** Use a previously trained TensorFlow model for inference.
- **Database Integration:** Persist user information, profiles and prediction records.
- **Responsive Interface:** Django templates, Bootstrap and custom CSS.
- **Data Isolation:** Associate profiles and predictions with their respective authenticated users.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, Django |
| Frontend | HTML, CSS, JavaScript |
| UI Framework | Bootstrap |
| Machine Learning | TensorFlow, Keras |
| Data Processing | NumPy, Pandas |
| Model Evaluation | Scikit-learn |
| Database | Django ORM / SQLite (development) |
| Model Format | TensorFlow Lite |
| Version Control | Git, GitHub |

---
## Distinctiveness and Complexity

CARDIA satisfies the distinctiveness and complexity requirements through its combination of machine learning, backend development, data management and user-facing functionality.

It is not simply a CRUD application, nor is it a machine learning model wrapped inside a single prediction form.

### 1. Integration of Machine Learning into a Full-Stack Application

The project involves training a neural network separately, evaluating its performance, converting the trained model and integrating it into a Django application.

This requires understanding the complete machine learning workflow, including preprocessing, feature consistency, model serialization and inference.

### 2. Relational Data Management

CARDIA implements a relationship between authenticated users, their family member profiles and individual prediction records.

The `Person` and `Prediction` models provide a structured way to associate assessments with the correct individual.

Instead of storing predictions as isolated results, the application maintains a persistent history that can be retrieved later.

### 3. Authentication and User-Specific Data

The application implements registration, login and logout functionality.

Profiles and prediction records are associated with authenticated users. This requires more than basic page rendering: views must retrieve and manipulate data within the correct user's scope.

### 4. Multiple Application Workflows

The application includes several connected workflows:

- Authentication and dashboard navigation.
- Personal profile creation.
- Family member management.
- Individual prediction generation.
- Persistent prediction storage.
- Historical assessment retrieval.

Each workflow interacts with the others while maintaining a consistent application structure.

### 5. Model Evaluation and Decision Thresholds

The machine learning component was not evaluated using accuracy alone.

ROC-AUC, precision, recall and confusion matrices were examined to understand the model's classification behaviour.

Different classification thresholds were also investigated to understand the trade-off between identifying positive cases and generating false positives.

### 6. Separation of Responsibilities

The project uses Django's Model-View-Template architecture.

Database operations, application logic, presentation and model inference are treated as separate responsibilities.

This makes the application easier to maintain and extend than placing all functionality inside one large view or template.

Taken together, these components demonstrate the complexity of CARDIA as an integrated software application rather than a single-purpose prediction script.

---

## Machine Learning Model

The machine learning component is one of the central parts of CARDIA.

The project uses a neural network trained on a cardiovascular dataset containing 918 records. The target variable is `HeartDisease`- [Click for Kaggle Dataset](https://www.kaggle.com/datasets/fedesoriano/heart-failure-prediction),
representing the binary classification task.

### Dataset and Preprocessing

The dataset contains the following original features:

- Age
- Sex
- ChestPainType
- RestingBP
- Cholesterol
- FastingBS
- RestingECG
- MaxHR
- ExerciseAngina
- Oldpeak
- ST_Slope

The target column is `HeartDisease`.

Before training, the dataset was prepared for neural network input:

1. Separated the target variable from the input features.
2. Converted categorical variables into numerical representations using one-hot encoding.
3. Prepared the final feature matrix.
4. Split the dataset into training and testing sets using an 80:20 split.
5. Used a fixed random state (`random_state=0`) for reproducibility.
6. Converted input features to `float32`.
7. Applied TensorFlow's `Normalization` layer to normalize numerical inputs.

The final model receives 15 processed input features.

### Model Architecture and Training

The model was developed using TensorFlow's Keras Sequential API.

The architecture consists of:

- Normalization layer
- Dense layer with 108 neurons and ReLU activation
- Dropout layer (0.2)
- Dense layer with 64 neurons and ReLU activation
- Dropout layer (0.2)
- Dense layer with 32 neurons and ReLU activation
- Dropout layer (0.2)
- Dense layer with 32 neurons and ReLU activation
- Output layer with one neuron and sigmoid activation

The model uses:

- **Optimizer:** Adam
- **Loss Function:** Binary Crossentropy
- **Output Activation:** Sigmoid

The sigmoid output represents the model's estimated probability for the positive class.

### Model Evaluation

The trained model was evaluated using a separate test dataset.

| Metric | Result |
|---|---:|
| Test Accuracy | 87.50% |
| Test Loss | 0.3561 |
| ROC-AUC | 0.9223 |

The classification report also showed:

| Class | Precision | Recall |
|---|---:|---:|
| 0 — No Heart Disease | 0.92 | 0.81 |
| 1 — Heart Disease | 0.84 | 0.94 |

The confusion matrix at the evaluated threshold was:

| | Predicted 0 | Predicted 1 |
|---|---:|---:|
| Actual 0 | 74 | 16 |
| Actual 1 | 10 | 84 |

A separate threshold evaluation was also performed to understand how changing the classification threshold affects precision and recall.

This was particularly important because cardiovascular risk classification should not be evaluated using accuracy alone.

**Accuracy and AUC measure different things:** accuracy measures the proportion of correct classifications at a particular threshold, whereas ROC-AUC measures how well the model distinguishes between the two classes across different thresholds.

### Model Deployment

After training and evaluation, the model was saved and converted into TensorFlow Lite format.

The trained model is maintained in the project's root `models/` directory.

The purpose of conversion was to separate model training from application inference. The web application can use the trained artifact without needing to repeat the training process whenever a user requests an assessment.

The model is therefore treated as a deployable component rather than training code embedded in the application.

---



### Python Files

| File | Responsibility |
|---|---|
| `manage.py` | Django command-line utility for running the application and managing migrations. |
| `settings.py` | Project configuration, installed applications, database settings, templates and static files. |
| `urls.py` | Defines application-level and project-level URL routing. |
| `models.py` | Defines database models, including `Person` and `Prediction`. |
| `views.py` | Handles authentication, profile management, prediction processing and history retrieval. |
| `admin.py` | Registers application models with Django's administration interface. |
| `apps.py` | Defines the Django application configuration. |
| `tests.py` | Provides the location for application tests. |
| `migrations/` | Contains database schema migration files. |

### HTML Templates

| File | Responsibility |
|---|---|
| `layout.html` | Shared page structure |
| `dashboard.html` |Common navigation. |
| `login.html` | User authentication interface. |
| `register.html` | New user registration. |
| `index.html` | Main dashboard and application overview. |
| `details.html` | Displays an individual member's information and assessment history. |
| `add.html` | Handles profile creation and editing. |
| `prediction.html` | Collects assessment inputs and displays prediction results. |
| `history.html` | Displays previously saved predictions. |

### Static and Model Files

| File | Responsibility |
|---|---|
| `styles.css` | Custom styling and visual presentation. |
| `heart_disease_model.tflite` | Converted, trained TensorFlow Lite model used for inference. |
| `requirements.txt` | Python dependencies required to install the application. |

---

## Installation and Setup
### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Apply Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 3. Run the Development Server

```bash
python manage.py runserver
```

Open the following address in your browser:

`http://127.0.0.1:8000/`

---

## How to Use

1. Register a new account or log in.
2. Access the main dashboard.
3. Create your personal profile if one does not already exist.
4. Navigate to the family section to add or manage additional profiles.
5. Select the profile for which you want to perform an assessment.
6. Enter the required cardiovascular assessment information.
7. Submit the form to generate a model prediction.
8. Review the result and its associated assessment information.
9. Visit prediction history to review previous assessments.

Each prediction is associated with the relevant profile, making it possible to maintain separate histories for different family members.

---
## Development Journey

CARDIA is also part of a larger journey into computer science, Python and artificial intelligence.

My interest in building software grew significantly through Harvard's CS50 courses.

### Starting with CS50

The initial introduction to programming and computer science came through:

- [CS50's Introduction to Computer Science Certificate (2024)](https://certificates.cs50.io/501ad176-b351-4920-b016-e58e8ae88409.pdf?size=letter)
- [CS50's Introduction to Artificial Intelligence with Python Certificate (2025)](https://certificates.cs50.io/56137f89-e7ba-421f-8c2d-29afebc3e1c6.pdf?size=letter)

These courses introduced me to Python, algorithms, artificial intelligence, machine learning and the broader foundations of software development.

While exploring machine learning, I became interested in TensorFlow and OpenCV and started experimenting beyond the course assignments.

### Am I Cooked?

[Am I Cooked? — GitHub Repository](https://github.com/aypy01/am-i-cooked)

My earlier heart disease prediction project was developed using Flask and classical machine learning techniques from the scikit-learn ecosystem.

It achieved a reported accuracy of approximately 96% in its original evaluation.

That project introduced me to the process of preparing datasets, training models and connecting predictions to a web application.

CARDIA builds upon that experience with a different dataset, a TensorFlow neural network and a more structured application architecture.

The performance figures of these two projects should not be treated as directly comparable because their datasets and evaluation setups differ.
### NERV — From Experiments to Deployment

[NERV — Live Application](https://web-production-6533e.up.railway.app/nerv/)

[GitHub Repository](https://github.com/aypy01/nerv)

NERV was another important step in this journey.

It is a full-stack AI project integrating TensorFlow-based inference with a Django backend and a custom JavaScript interface.

NERV focuses on taking trained machine learning models and deploying them into a usable, end-to-end workflow rather than treating them as isolated experiments.


### Exploring TensorFlow and OpenCV

I continued experimenting with neural networks and computer vision through independent projects.

#### TensorFlow Projects

[TensorFlow Repository](https://github.com/aypy01/tensorflow)

Some of the experiments include:

- [IMDb Sentiment Classification](https://github.com/aypy01/tensorflow/blob/main/sentiments.ipynb) — Text preprocessing, vectorization, embedding and binary sentiment classification, achieving approximately 81.9% test accuracy.
- [Fuel Efficiency](https://github.com/aypy01/tensorflow/blob/main/fuel_efficiency.ipynb) — Regression using normalized numerical features, achieving approximately 1.81 MAE.
- [Fashion MNIST](https://github.com/aypy01/tensorflow/blob/main/fashion-mnist-image-classifier.py) — CNN-based image classification, achieving approximately 92.5% test accuracy.
- [Dogs vs Cats](https://github.com/aypy01/tensorflow) — Image classification using MobileNetV2, achieving approximately 94% accuracy.
- [BiLSTM Yapper](https://github.com/aypy01/tensorflow) — Text classification using a bidirectional LSTM architecture, achieving approximately 85.8% accuracy.

[Models Directory](https://github.com/aypy01/tensorflow/tree/main/models)

#### OpenCV Projects

[OpenCV Repository](https://github.com/aypy01/opencv)

These experiments helped me understand image processing, computer vision operations, image classification and practical model development.


### CS50 Web and Full-Stack Development

[CS50's Web Programming with Python and JavaScript](https://cs50.harvard.edu/web/)

Exploring Django, databases, authentication, JavaScript and application architecture helped connect my machine learning experiments with conventional software engineering.

I began using Git and GitHub more consistently and developed a better understanding of how individual components fit into a complete application.

CARDIA brings these experiences together.

I enrolled in CS50 Web in 2025, and although obtaining the certificate was not the primary outcome of this journey, the course became an opportunity to explore beyond weekly assignments and build independent projects.

The goal was to understand the technology well enough to use it independently.

---

## Additional Information

### Important Notes

- CARDIA is an educational and experimental machine learning project.
- Predictions are model-generated estimates, not medical diagnoses.
- The model's performance is based on its evaluation dataset and should not be interpreted as guaranteed real-world clinical performance.
- The application should not be used to replace medical consultation or emergency medical care.
- A production deployment requires appropriate security configuration, database management and protection of sensitive personal information.
- The trained model must receive inputs in the same feature order and preprocessing format used during training.

### Future Scope

Potential areas of improvement include:

- Additional model evaluation using external datasets.
- More extensive validation and calibration.
- Improved interpretability of model predictions.
- Enhanced visualization of prediction history.
- More comprehensive automated testing.
- Production deployment and security improvements.

---

## Credits & Acknowledgements

- **Kiran Jain** — My primary school homeroom teacher, whose early trust and encouragement shaped my confidence in learning and building.
- [David J. Malan](https://github.com/dmalan) — CS50 instructor.
- [Brian Yu](https://github.com/brianyu28) — CS50 Web.
- [TensorFlow](https://github.com/tensorflow/tensorflow) — Model training and inference.
- [Django](https://github.com/django/django) — Backend and web integration.
- [CS50](https://cs50.harvard.edu/) — Computer science foundations.
- [scikit-learn](https://github.com/scikit-learn/scikit-learn) — Classical machine learning utilities and evaluation.
- [Google Colab](https://colab.research.google.com/) — Experimentation and prototyping.
- Google Gemini -- Generating the Background Base image.
- ChatGPT — Assistance with documentation.
---

## Author
 <p align="left">
  Created and maintained by &nbsp;
  <a href="https://aypy01.github.io/" target="_blank">
  <img src="https://img.shields.io/badge/Aditya_Yadav-aypy01-e6770b?style=flat-square&logo=github&logoColor=00FF80&labelColor=765898" alt="GitHub Badge"/>
</a>
</p>
<p align="left">
  Github &nbsp;
  <a href="https://github.com/aypy01/" target="_blank">
  <img src="https://img.shields.io/badge/Github-aypy01-e6770b?style=flat-square&logo=github&logoColor=00FF80&labelColor=765898" alt="GitHub Badge"/>
</a>
</p>
<p>
<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&duration=3000&pause=500&color=00FF80&background=765898&center=false&vCenter=false&width=440&lines=Break+Things+First%2C+Understand+Later;Built+to+Debug%2C+Not+Repeat;Learning+What+Actually+Sticks;Code.+Observe.+Refine." alt="Typing SVG" />
</p>

---
