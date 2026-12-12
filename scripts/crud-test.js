
const BASE_URL = process.env.API_BASE_URL || "http://localhost:5000";

const uniqueId = `${Date.now()}`;
const testEmployee = {
    name: "Docker CRUD Automated Test",
    email: `docker-crud-${uniqueId}@example.com`,
    department: "DevOps",
    designation: "DevOps Engineer",
    salary: 60000
};

let employeeId = null;
let employeeDeleted = false;

async function request(endpoint, method = "GET", data = null) {
    const options = {
        method,
        headers: {
            "Content-Type": "application/json"
        }
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const text = await response.text();

    let body;
    try {
        body = text ? JSON.parse(text) : null;
    } catch {
        body = text;
    }

    return {
        status: response.status,
        body
    };
}

function verifyStatus(testName, actual, expected) {
    if (actual !== expected) {
        throw new Error(
            `${testName} failed: expected HTTP ${expected}, received HTTP ${actual}`
        );
    }

    console.log(`PASS: ${testName}`);
}

async function runCrudTests() {
    try {
        console.log("\n===== EMPLOYEE API AUTOMATED TESTS =====");
        console.log(`API: ${BASE_URL}\n`);

        // 1. Backend health
        let result = await request("/health");
        verifyStatus("Backend health", result.status, 200);

        // 2. Database health
        result = await request("/db-health");
        verifyStatus("Database connectivity", result.status, 200);

        // 3. Get all employees
        result = await request("/api/employees");
        verifyStatus("Get all employees", result.status, 200);

        if (!Array.isArray(result.body)) {
            throw new Error("Get all employees did not return an array");
        }

        // 4. Create employee
        result = await request(
            "/api/employees",
            "POST",
            testEmployee
        );

        verifyStatus("Create employee", result.status, 201);

        employeeId = result.body?.employeeId;

        if (!employeeId) {
            throw new Error("Employee ID was not returned after creation");
        }

        console.log(`Created employee ID: ${employeeId}`);

        // 5. Get employee by ID
        result = await request(`/api/employees/${employeeId}`);
        verifyStatus("Get employee by ID", result.status, 200);

        if (result.body.email !== testEmployee.email) {
            throw new Error("Retrieved employee email does not match");
        }

        // 6. Update employee
        const updatedEmployee = {
            ...testEmployee,
            name: "Docker CRUD Updated",
            designation: "Senior DevOps Engineer",
            salary: 75000
        };

        result = await request(
            `/api/employees/${employeeId}`,
            "PUT",
            updatedEmployee
        );

        verifyStatus("Update employee", result.status, 200);

        // 7. Verify update
        result = await request(`/api/employees/${employeeId}`);
        verifyStatus("Verify updated employee", result.status, 200);

        if (
            result.body.name !== updatedEmployee.name ||
            result.body.designation !== updatedEmployee.designation
        ) {
            throw new Error("Updated employee details do not match");
        }

        // 8. Delete employee
        result = await request(
            `/api/employees/${employeeId}`,

            "DELETE"
        );

        verifyStatus("Delete employee", result.status, 200);
        employeeDeleted = true;

        // 9. Verify deletion
        result = await request(`/api/employees/${employeeId}`);
        verifyStatus("Verify deleted employee returns 404", result.status, 404);

        console.log("\n===== ALL TESTS PASSED SUCCESSFULLY =====");
    } catch (error) {
        console.error("\n===== TEST FAILED =====");
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        // Clean up our test record if a failure occurs before deletion.
        if (employeeId && !employeeDeleted) {
            try {
                const cleanup = await request(
                    `/api/employees/${employeeId}`,
                    "DELETE"
                );

                if (cleanup.status === 200 || cleanup.status === 404) {
                    console.log("Test employee cleanup completed.");
                } else {
                    console.error(
                        `Cleanup needs attention: HTTP ${cleanup.status}`
                    );
                }
            } catch (error) {
                console.error("Automatic cleanup failed:", error.message);
            }
        }
    }
}

runCrudTests();
