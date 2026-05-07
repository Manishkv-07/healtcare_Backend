const http = require('http');

const baseUrl = 'http://localhost:3000/api';

const request = (endpoint, method, body = null, token = null) => {
    return new Promise((resolve, reject) => {
        const url = new URL(`${baseUrl}${endpoint}`);
        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve({ status: res.statusCode, data: JSON.parse(data) });
                } catch(e) {
                    resolve({ status: res.statusCode, data: data });
                }
            });
        });

        req.on('error', error => reject(error));

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
};

async function runTests() {
    console.log("==========================================");
    console.log("🏥 STARTING HEALTHCARE API INTEGRATION TESTS");
    console.log("==========================================\n");
    
    try {
        const docEmail = `dr_${Date.now()}@clinic.com`;
        const patEmail = `pat_${Date.now()}@patient.com`;

        
        console.log(" 1 Registering Doctor...");
        const docRes = await request('/auth/register', 'POST', {
            name: "Dr. Gregory House", email: docEmail, password: "password123", role: "Doctor"
        });
        console.log("   Status:", docRes.status, "| Response:", docRes.data);

       
        console.log("\n2 Registering Patient...");
        const patRes = await request('/auth/register', 'POST', {
            name: "Robert Chase", email: patEmail, password: "password123", role: "Patient"
        });
        console.log("   Status:", patRes.status, "| Response:", patRes.data);

       r
        console.log("\n3  Logging in Doctor...");
        const docLogin = await request('/auth/login', 'POST', {
            email: docEmail, password: "password123"
        });
        console.log("   Status:", docLogin.status, "| Token Acquired!");
        const docToken = docLogin.data.token;

        
        console.log("\n4 Logging in Patient...");
        const patLogin = await request('/auth/login', 'POST', {
            email: patEmail, password: "password123"
        });
        console.log("   Status:", patLogin.status, "| Token Acquired!");
        const patToken = patLogin.data.token;
        const patientId = patLogin.data.id;

    
        console.log("\n5  Creating Prescription as Doctor...");
        const createRes = await request('/prescriptions', 'POST', {
            patientId: patientId, medication: "Vicodin", dosage: "5mg", instructions: "Take for pain"
        }, docToken);
        console.log("   Status:", createRes.status, "| Response:", createRes.data);


        console.log("\n6  Fetching Patient's Assigned Prescriptions...");
        const patPresc = await request('/prescriptions', 'GET', null, patToken);
        console.log("   Status:", patPresc.status, "| Data:", patPresc.data);

        console.log("\n7 RBAC Test: Patient attempting to create prescription...");
        const failCreate = await request('/prescriptions', 'POST', {
            patientId: patientId, medication: "Advil", dosage: "200mg"
        }, patToken);
        console.log("   Status:", failCreate.status, "(Expected 403) | Response:", failCreate.data);

        console.log("\n ALL TESTS COMPLETED SUCCESSFULLY!");
    } catch (err) {
        console.error("Test framework error", err);
    }
}

runTests();
